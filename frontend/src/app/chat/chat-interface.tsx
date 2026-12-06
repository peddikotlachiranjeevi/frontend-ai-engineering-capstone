"use client";

import { useChat } from "@ai-sdk/react";
import type { AppUIMessage } from "@/lib/chat-types";
import { getFriendlyChatError } from "@/lib/chat-errors";
import { ProjectReadinessToolCard } from "./project-readiness-tool-card";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bot,
  Check,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  User,
  Wifi,
} from "lucide-react";

const STORAGE_KEY = "fe07-tool-results";

function isSavedMessageList(value: unknown): value is AppUIMessage[] {
  if (!Array.isArray(value)) return false;

  return value.every(
    (item) =>
      typeof item === "object" &&
      item !== null &&
      "id" in item &&
      typeof item.id === "string" &&
      "role" in item &&
      (item.role === "user" || item.role === "assistant") &&
      "parts" in item &&
      Array.isArray(item.parts)
  );
}

export default function ChatInterface() {
  const {
    messages,
    sendMessage,
    regenerate,
    status,
    stop,
    error,
    setMessages,
    clearError,
  } = useChat<AppUIMessage>();

  const [input, setInput] = useState("");
  const [restored, setRestored] = useState(false);
  const [showJump, setShowJump] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const retryLockRef = useRef(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const followLatestRef = useRef(true);

  const isBusy = status === "submitted" || status === "streaming";
  const lastMessage = messages[messages.length - 1];

  const assistantHasText =
    lastMessage?.role === "assistant" &&
    lastMessage.parts.some(
      (part) => part.type === "text" && part.text.length > 0
    );

  const assistantHasToolPart =
    lastMessage?.role === "assistant" &&
    lastMessage.parts.some(
      (part) => part.type === "tool-scoreProjectReadiness"
    );

  const showThinking =
    isBusy && !assistantHasText && !assistantHasToolPart;

  // Restore the conversation after the client has mounted.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (isSavedMessageList(parsed)) {
          setMessages(parsed);
        }
      }
    } catch (storageError) {
      console.warn("Could not restore chat history:", storageError);
    } finally {
      setRestored(true);
    }
  }, [setMessages]);

  // Persist complete and partially streamed messages in this browser.
  useEffect(() => {
    if (!restored) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (storageError) {
      console.warn("Could not save chat history:", storageError);
    }
  }, [messages, restored]);

  // Follow the stream only while the user has not scrolled away.
  useEffect(() => {
    const container = scrollRef.current;

    if (container && followLatestRef.current) {
      container.scrollTop = container.scrollHeight;
      setShowJump(false);
    }
  }, [messages, status]);

  const handleScroll = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    const isNearBottom = distanceFromBottom < 100;

    followLatestRef.current = isNearBottom;
    setShowJump(!isNearBottom);
  }, []);

  function jumpToLatest() {
    followLatestRef.current = true;
    setShowJump(false);

    const container = scrollRef.current;

    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = input.trim();

    if (!text || isBusy || !restored) return;

    followLatestRef.current = true;
    setShowJump(false);
    setInput("");
    clearError();

    void sendMessage({ text });
  }

  async function retryLastResponse() {
    if (!error || isBusy || retryLockRef.current) return;

    retryLockRef.current = true;
    setIsRetrying(true);
    clearError();

    try {
      await regenerate();
    } catch (retryError) {
      console.error("Chat retry failed:", retryError);
    } finally {
      retryLockRef.current = false;
      setIsRetrying(false);
    }
  }
  function handleInputKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  function clearConversation() {
    if (isBusy) return;

    setMessages([]);

    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (storageError) {
      console.warn("Could not clear saved conversation:", storageError);
    }
  }

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-slate-50 text-slate-900">
      <header className="z-10 flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-8">
        <a href="/" className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-violet-700 text-white">
            <Bot size={21} />
          </span>
          <span>
            <strong className="block text-sm font-bold tracking-tight">
              Frontend AI Assistant
            </strong>
            <span className="mt-0.5 block text-xs text-slate-600">
              Streaming conversation
            </span>
          </span>
        </a>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 sm:flex">
            <Wifi size={13} /> AI chat
          </span>
          <button
            type="button"
            onClick={clearConversation}
            disabled={isBusy || messages.length === 0}
            aria-label="Clear conversation"
            title="Clear conversation"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </header>

      <section
        ref={scrollRef}
        onScroll={handleScroll}
        aria-label="Chat messages"
        className="relative min-h-0 flex-1 overflow-y-auto scroll-smooth"
      >
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 py-7 sm:px-7">
          {!restored && (
            <div className="m-auto text-sm text-slate-600" role="status">
              Restoring your conversationâ€¦
            </div>
          )}

          {restored && messages.length === 0 && (
            <div className="m-auto flex w-full max-w-xl flex-col items-center py-12 text-center">
              <div className="mb-6 grid size-16 place-items-center rounded-2xl bg-violet-100 text-violet-700">
                <Sparkles size={30} />
              </div>

              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-700">
                Your AI workspace
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                What can we explore today?
              </h1>

              <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">
                Ask questions, explore ideas, or get help with your frontend
                engineering work. Responses appear as they are generated.
              </p>

              <div className="mt-8 grid w-full gap-3 text-left sm:grid-cols-2">
                {[
                  "Explain React Server Components simply.",
                  "Help me plan an accessible React interface.",
                  "Explain how streaming AI responses work.",
                  "Review this TypeScript code for improvements.",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setInput(suggestion)}
                    className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800 focus-visible:outline-2 focus-visible:outline-violet-600"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <article
              key={message.id}
              aria-label={message.role === "user" ? "Your message" : "AI response"}
              className={`mb-6 flex gap-3 sm:gap-4 ${
                message.role === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div
                className={`mt-1 grid size-8 shrink-0 place-items-center rounded-full ${
                  message.role === "user"
                    ? "bg-slate-800 text-white"
                    : "bg-violet-100 text-violet-700"
                }`}
                aria-hidden="true"
              >
                {message.role === "user" ? (
                  <User size={16} />
                ) : (
                  <Bot size={17} />
                )}
              </div>

              <div
                className={`max-w-[88%] min-w-0 rounded-2xl px-4 py-3 sm:max-w-[82%] ${
                  message.role === "user"
                    ? "rounded-tr-sm bg-violet-700 text-white"
                    : "rounded-tl-sm border border-slate-200 bg-white text-slate-800 shadow-sm"
                }`}
              >
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold opacity-70">
                  {message.role === "user" ? "You" : "Assistant"}
                  {message.role === "assistant" && <Sparkles size={12} />}
                </div>

                {message.parts.map((part, index) => {
                  if (part.type === "text") {
                    return (
                      <p
                        key={`${message.id}-${index}`}
                        className="whitespace-pre-wrap break-words text-sm leading-7"
                        aria-live={message.role === "assistant" ? "polite" : undefined}
                        aria-atomic={message.role === "assistant" ? "false" : undefined}
                        aria-relevant={message.role === "assistant" ? "additions text" : undefined}
                      >
                        {part.text}
                      </p>
                    );
                  }

                  if (part.type === "tool-scoreProjectReadiness") {
                    return (
                      <ProjectReadinessToolCard
                        key={part.toolCallId}
                        part={part}
                      />
                    );
                  }

                  return null;
                })}
              </div>
            </article>
          ))}

          {showThinking && (
            <div className="mb-5 flex items-center gap-3" role="status" aria-live="polite">
              <span className="grid size-8 place-items-center rounded-full bg-violet-100 text-violet-700">
                <Bot size={17} />
              </span>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                <span className="text-xs font-medium text-slate-600">
                  Thinking
                </span>
                <span className="flex gap-1">
                  <span className="size-1.5 animate-bounce rounded-full bg-violet-500 [animation-delay:-0.2s] motion-reduce:animate-none" />
                  <span className="size-1.5 animate-bounce rounded-full bg-violet-500 [animation-delay:-0.1s] motion-reduce:animate-none" />
                  <span className="size-1.5 animate-bounce rounded-full bg-violet-500 motion-reduce:animate-none" />
                </span>
              </div>
            </div>
          )}
        </div>

        {showJump && (
          <button
            type="button"
            onClick={jumpToLatest}
            className="sticky bottom-4 left-full mr-4 flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-lg hover:bg-violet-50"
          >
            <ArrowDown size={14} /> Jump to latest
          </button>
        )}
      </section>

      <footer className="shrink-0 border-t border-slate-200 bg-white px-3 py-4 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {error && (
            <div
              role="alert"
              className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
            >
              <p className="font-bold">Your response was interrupted.</p>
              <p className="mt-1 text-xs leading-5">
                {getFriendlyChatError(error)}
              </p>
              <button
                type="button"
                onClick={retryLastResponse}
                disabled={isBusy || isRetrying}
                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-rose-700 px-4 py-2 text-xs font-bold text-white hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw size={14} />
                {isRetrying ? "Retryingâ€¦" : "Retry failed response"}
              </button>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-2 rounded-2xl border border-slate-300 bg-white p-2 shadow-sm transition focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-100 sm:gap-3"
          >
            <label htmlFor="chat-input" className="sr-only">
              Write your message
            </label>

            <textarea
              id="chat-input"
              rows={1}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={4000}
              onKeyDown={handleInputKeyDown}
              placeholder={
                restored ? "Message your AI assistantâ€¦" : "Restoring chatâ€¦"
              }
              disabled={!restored}
              className="max-h-32 min-h-11 min-w-0 flex-1 resize-y bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-600 disabled:opacity-50"
            />

            {isBusy ? (
              <button
                type="button"
                onClick={stop}
                aria-label="Stop generating response"
                className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              >
                <Square size={14} fill="currentColor" /> Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!restored || !input.trim()}
                aria-label="Send message"
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-violet-700 text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowUp size={20} />
              </button>
            )}
          </form>

          <div className="mt-3 flex items-center justify-between gap-3 px-1 text-[11px] text-slate-600">
            <span>Enter to send Â· Shift + Enter for a new line</span>
            <span className="flex items-center gap-1">
              <Check size={12} /> Conversation saved in this browser
            </span>
          </div>
          <p className="mt-2 text-center text-[10px] text-slate-600">
            AI responses may contain mistakes. Verify important information.
          </p>
        </div>
      </footer>
    </main>
  );
}

