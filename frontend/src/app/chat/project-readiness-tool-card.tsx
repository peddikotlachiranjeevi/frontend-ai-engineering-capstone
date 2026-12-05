"use client";

import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  LoaderCircle,
} from "lucide-react";
import type { ScoreProjectReadinessPart } from "@/lib/chat-types";

export function ProjectReadinessToolCard({
  part,
}: {
  part: ScoreProjectReadinessPart;
}) {
  switch (part.state) {
    case "input-streaming":
      return (
        <section
          className="tool-state-enter my-3 rounded-xl border border-sky-200 bg-sky-50 p-4"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-sky-800">
            <LoaderCircle size={17} className="animate-spin" />
            Receiving project details
          </div>
          <p className="mt-2 text-xs text-sky-700">
            The model is preparing the structured tool input.
          </p>
          <p className="mt-2 text-sm font-medium text-slate-800">
            {part.input?.projectName || "Identifying project…"}
          </p>
        </section>
      );

    case "input-available":
      return (
        <section
          className="tool-state-enter my-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
            <ClipboardCheck size={17} />
            Project details validated
          </div>
          <p className="mt-2 text-sm font-medium text-slate-800">
            {part.input.projectName}
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Checking tests, documentation, deployment, project scope, and
            milestone progress on the server.
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-amber-100">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-amber-500" />
          </div>
        </section>
      );

    case "output-available": {
      const result = part.output;
      const scoreTone =
        result.score >= 85
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : result.score >= 65
            ? "border-amber-200 bg-amber-50 text-amber-800"
            : "border-rose-200 bg-rose-50 text-rose-800";

      const barTone =
        result.score >= 85
          ? "bg-emerald-500"
          : result.score >= 65
            ? "bg-amber-500"
            : "bg-rose-500";

      return (
        <section className="tool-state-enter my-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <CheckCircle2 size={17} className="text-emerald-600" />
                Project readiness report
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {result.projectName}
              </p>
            </div>
            <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-violet-700">
              Server tool
            </span>
          </div>

          <div className="p-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Readiness score
                </p>
                <p className="mt-1 text-4xl font-bold tracking-tight text-slate-950">
                  {result.score}
                  <span className="ml-1 text-base font-medium text-slate-400">
                    /100
                  </span>
                </p>
              </div>
              <span
                className={`rounded-lg border px-3 py-2 text-xs font-bold ${scoreTone}`}
              >
                {result.readiness}
              </span>
            </div>

            <div
              className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-label="Project readiness score"
              aria-valuenow={result.score}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${barTone}`}
                style={{ width: `${result.score}%` }}
              />
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-600">
              {result.summary}
            </p>

            <div className="mt-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Evaluation checks
              </h4>
              <ul className="mt-2 space-y-2">
                {result.checks.map((check) => (
                  <li
                    key={check.label}
                    className="flex items-start gap-2 rounded-lg bg-slate-50 p-2.5"
                  >
                    {check.status === "passed" ? (
                      <CheckCircle2
                        size={16}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />
                    ) : (
                      <AlertCircle
                        size={16}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800">
                        {check.label}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-500">
                        {check.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 rounded-lg border border-violet-100 bg-violet-50 p-3">
              <h4 className="text-xs font-bold text-violet-900">
                Recommended next steps
              </h4>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-5 text-violet-900">
                {result.recommendations.map((recommendation, index) => (
                  <li key={`${index}-${recommendation}`}>
                    {recommendation}
                  </li>
                ))}
              </ol>
            </div>

            <p className="mt-3 text-[10px] leading-4 text-slate-400">
              Checklist estimate based on supplied information. This is not an
              automated code or security audit.
            </p>
          </div>
        </section>
      );
    }

    case "output-error":
      return (
        <section
          className="tool-state-enter my-3 rounded-xl border border-rose-300 bg-rose-50 p-4"
          role="alert"
          aria-live="assertive"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-rose-800">
            <AlertCircle size={18} />
            Project readiness check failed
          </div>
          <p className="mt-2 text-xs leading-5 text-rose-700">
            The server tool could not complete this evaluation. Your
            conversation is still available; you can try the check again.
          </p>
          <div className="mt-3 rounded-lg border border-rose-200 bg-white/80 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-500">
              Error detail
            </p>
            <p className="mt-1 break-words text-xs leading-5 text-rose-800">
              {part.errorText || "An unexpected tool execution error occurred."}
            </p>
          </div>
        </section>
      );

    default:
      return null;
  }
}
