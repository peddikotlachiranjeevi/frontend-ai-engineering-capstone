import { createAnthropic } from "@ai-sdk/anthropic";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import {
  CHAT_MODEL_ID,
  CHAT_SYSTEM_PROMPT,
} from "@/lib/ai-config";


export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return Response.json(
      {
        error:
          "Anthropic API key is missing. Configure ANTHROPIC_API_KEY in frontend/.env.local.",
      },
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

  const messages = body.messages as UIMessage[];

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

  try {
    const anthropic = createAnthropic({ apiKey });

    const result = streamText({
      model: anthropic(CHAT_MODEL_ID),
      system: CHAT_SYSTEM_PROMPT,
      messages: await convertToModelMessages(messages),
      maxOutputTokens: 1200,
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

