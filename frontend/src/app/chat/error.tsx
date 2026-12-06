"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCcw } from "lucide-react";

export default function ChatError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Chat route error:", error);
  }, [error]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-700">
          <AlertTriangle size={26} />
        </span>
        <h1 className="mt-5 text-xl font-bold text-slate-950">
          The chat could not load
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Your previous conversation may still be saved in this browser. Try the chat again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
        >
          <RefreshCcw size={16} /> Reload chat
        </button>
        <a href="/" className="mt-4 block text-sm font-medium text-slate-600 underline underline-offset-4">
          Return to the studio
        </a>
      </section>
    </main>
  );
}
