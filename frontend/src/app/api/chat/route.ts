import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import {
  convertToModelMessages,
  isStepCount,
  streamText,
} from "ai";
import type { AppUIMessage } from "@/lib/chat-types";
import { CHAT_MODEL_ID, CHAT_SYSTEM_PROMPT } from "@/lib/ai-config";
import { scoreProjectReadinessTool } from "@/lib/tools/project-readiness";

// Keep the stream bounded. Netlify's streaming-function ceiling is 60 seconds.
export const maxDuration = 30;

const MAX_BODY_BYTES = 128 * 1024;
const MAX_MESSAGES = 40;
const MAX_LAST_MESSAGE_CHARS = 4_000;
const MAX_CONVERSATION_TEXT_CHARS = 32_000;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1_000;
const RATE_LIMIT_MAX_REQUESTS = 10;

type RateLimitBucket = { count: number; resetAt: number };

// Best-effort protection for a warm serverless instance. This map is not shared
// across Netlify instances; use a shared store for a globally enforced quota.
const rateLimitBuckets = new Map<string, RateLimitBucket>();

function getClientKey(request: Request): string {
  const headers = request.headers;
  const netlifyIp = headers.get("x-nf-client-connection-ip")?.trim();
  const realIp = headers.get("x-real-ip")?.trim();
  const forwardedIp = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return netlifyIp || realIp || forwardedIp || "unknown";
}

function takeRateLimitSlot(request: Request): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  for (const [key, bucket] of rateLimitBuckets) {
    if (bucket.resetAt <= now) rateLimitBuckets.delete(key);
  }

  const key = getClientKey(request);
  const current = rateLimitBuckets.get(key);

  if (!current || current.resetAt <= now) {
    rateLimitBuckets.set(key, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1_000)),
    };
  }

  current.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function POST(request: Request) {
  const openRouterKey = process.env.OPENROUTER_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;

  if (!openRouterKey && !anthropicKey) {
    return Response.json(
      { error: "Configure OPENROUTER_API_KEY or ANTHROPIC_API_KEY in your environment." },
      { status: 503 },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return Response.json(
      { error: "The request is too large. Shorten the conversation and try again." },
      { status: 413 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("messages" in body) ||
    !Array.isArray(body.messages)
  ) {
    return Response.json(
      { error: "A messages array is required." },
      { status: 400 },
    );
  }

  const rawMessages = body.messages;
  if (rawMessages.length === 0 || rawMessages.length > MAX_MESSAGES) {
    return Response.json(
      { error: `Conversation must contain between 1 and ${MAX_MESSAGES} messages. Clear the conversation to start a new one.` },
      { status: 400 },
    );
  }

  const messagesAreValid = rawMessages.every(
    (message: unknown) =>
      typeof message === "object" &&
      message !== null &&
      "role" in message &&
      (message.role === "user" || message.role === "assistant") &&
      "parts" in message &&
      Array.isArray(message.parts) &&
      message.parts.every(
        (part: unknown) =>
          typeof part === "object" &&
          part !== null &&
          "type" in part &&
          (part.type !== "text" || ("text" in part && typeof part.text === "string")),
      ),
  );

  if (!messagesAreValid) {
    return Response.json({ error: "One or more messages are invalid." }, { status: 400 });
  }

  const messages = rawMessages as AppUIMessage[];
  const totalTextChars = messages.reduce((total, message) => {
    const messageText = message.parts
      .filter((part) => part.type === "text")
      .map((part) => part.text)
      .join("");
    return total + messageText.length;
  }, 0);

  if (totalTextChars > MAX_CONVERSATION_TEXT_CHARS) {
    return Response.json(
      { error: "This conversation is too long to process. Clear the conversation and try again." },
      { status: 413 },
    );
  }

  const lastMessage = messages[messages.length - 1];
  if (!lastMessage || lastMessage.role !== "user" || !Array.isArray(lastMessage.parts)) {
    return Response.json(
      { error: "The last message must be a user message." },
      { status: 400 },
    );
  }

  const lastText = lastMessage.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("")
    .trim();

  if (!lastText || lastText.length > MAX_LAST_MESSAGE_CHARS) {
    return Response.json(
      { error: `Your latest message must contain text and be no longer than ${MAX_LAST_MESSAGE_CHARS.toLocaleString()} characters.` },
      { status: 400 },
    );
  }

  const testScenario =
    "fe08TestScenario" in body && typeof body.fe08TestScenario === "string"
      ? body.fe08TestScenario
      : "";

  // Retain the intentional development-only FE-08 error-state demonstration.
  if (process.env.NODE_ENV !== "production" && testScenario === "rate-limit") {
    return Response.json(
      {
        error: "RATE_LIMITED",
        message: "The demo rate limit has been reached. Wait a moment, then retry your assessment.",
      },
      { status: 429, headers: { "Retry-After": "10" } },
    );
  }

  const rateLimit = takeRateLimitSlot(request);
  if (!rateLimit.allowed) {
    return Response.json(
      {
        error: "RATE_LIMITED",
        message: "This demo has reached its request limit. Please wait before sending another message.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  try {
    const model = openRouterKey
      ? createOpenAI({
          apiKey: openRouterKey,
          baseURL: "https://openrouter.ai/api/v1",
          headers: {
            "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "https://chiru-fe-aa3-signature-shader.netlify.app",
            "X-Title": "Project Readiness Studio",
          },
        }).chat(process.env.OPENROUTER_MODEL?.trim() || "openrouter/free")
      : createAnthropic({ apiKey: anthropicKey! })(CHAT_MODEL_ID);

    const result = streamText({
      model,
      system: CHAT_SYSTEM_PROMPT,
      messages: await convertToModelMessages(messages),
      tools: {
        scoreProjectReadiness: scoreProjectReadinessTool,
      },
      stopWhen: isStepCount(4),
      maxOutputTokens: 1_200,
      abortSignal: request.signal,
      onError({ error }) {
        console.error("AI streaming error:", error);
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Chat route error:", error);
    return Response.json(
      { error: "Unable to start the AI response. Please try again." },
      { status: 500 },
    );
  }
}
