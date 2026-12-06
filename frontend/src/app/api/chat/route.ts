import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import {
  convertToModelMessages,
  isStepCount,
  streamText,
} from "ai";
import type { AppUIMessage } from "@/lib/chat-types";
import {
  CHAT_MODEL_ID,
  CHAT_SYSTEM_PROMPT,
} from "@/lib/ai-config";
import { scoreProjectReadinessTool } from "@/lib/tools/project-readiness";

export async function POST(request: Request) {
  const openRouterKey = process.env.OPENROUTER_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;

  if (!openRouterKey && !anthropicKey) {
    return Response.json(
      { error: "Configure OPENROUTER_API_KEY or ANTHROPIC_API_KEY in .env.local." },
      { status: 503 }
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
      { status: 400 }
    );
  }

  const messages = body.messages as AppUIMessage[];

  if (messages.length === 0 || messages.length > 40) {
    return Response.json(
      { error: "Conversation must contain between 1 and 40 messages." },
      { status: 400 }
    );
  }

  const lastMessage = messages[messages.length - 1];

  if (
    !lastMessage ||
    lastMessage.role !== "user" ||
    !Array.isArray(lastMessage.parts)
  ) {
    return Response.json(
      { error: "The last message must be a user message." },
      { status: 400 }
    );
  }

  const lastText = lastMessage.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("")
    .trim();

  if (!lastText || lastText.length > 8000) {
    return Response.json(
      { error: "Your message must contain text and be under 8,000 characters." },
      { status: 400 }
    );
  }

  const testScenario =
    "fe08TestScenario" in body && typeof body.fe08TestScenario === "string"
      ? body.fe08TestScenario
      : "";

  if (
    process.env.NODE_ENV !== "production" &&
    testScenario === "rate-limit"
  ) {
    return Response.json(
      {
        error: "RATE_LIMITED",
        message: "The demo rate limit has been reached. Wait a moment, then retry your assessment.",
      },
      {
        status: 429,
        headers: { "Retry-After": "10" },
      }
    );
  }

  try {
    const model = openRouterKey
      ? createOpenAI({
          apiKey: openRouterKey,
          baseURL: "https://openrouter.ai/api/v1",
          headers: {
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Frontend AI Engineering FE-07",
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
      maxOutputTokens: 1600,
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
      { status: 500 }
    );
  }
}
