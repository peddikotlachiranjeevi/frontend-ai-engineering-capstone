"use client";

import { useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import {
  Activity,
  ArrowRight,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  ExternalLink,
  LoaderCircle,
  MessageSquareText,
  RefreshCcw,
  Rocket,
  ShieldCheck,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import type { AppUIMessage } from "@/lib/chat-types";
import { getFriendlyChatError } from "@/lib/chat-errors";
import { ProjectReadinessToolCard } from "./chat/project-readiness-tool-card";

const initialSummary =
  "A responsive task management application where users can create, edit, delete, and filter tasks. It includes authentication, API validation, error handling, and a dashboard.";

export default function ProjectReadinessStudio() {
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

  const [projectName, setProjectName] = useState("Demo Task Planner");
  const [projectSummary, setProjectSummary] = useState(initialSummary);
  const [completedMilestones, setCompletedMilestones] = useState(4);
  const [hasAutomatedTests, setHasAutomatedTests] = useState(true);
  const [hasReadme, setHasReadme] = useState(true);
  const [hasPublicDeployment, setHasPublicDeployment] = useState(false);

  const isBusy = status === "submitted" || status === "streaming";
  const [isRetrying, setIsRetrying] = useState(false);
  const retryLock = useRef(false);

  const formIsValid =
    projectName.trim().length >= 2 &&
    projectSummary.trim().length >= 20 &&
    projectSummary.trim().length <= 500;

  function buildPrompt(simulateFailure = false) {
    return [
      "Use the scoreProjectReadiness tool to evaluate this project.",
      "Use the supplied evidence exactly. Do not invent missing facts.",
      "Do not calculate a manual score. Call the server tool.",
      "",
      `Project name: ${projectName.trim()}`,
      `Project summary: ${projectSummary.trim()}`,
      `Completed milestones: ${completedMilestones}`,
      `Automated tests: ${hasAutomatedTests ? "Yes" : "No"}`,
      `README documentation: ${hasReadme ? "Yes" : "No"}`,
      `Public deployment: ${hasPublicDeployment ? "Yes" : "No"}`,
      `simulateFailure: ${simulateFailure ? "true" : "false"}`,
      "",
      simulateFailure
        ? "This is an intentional error-state demonstration. Set simulateFailure to true."
        : "Return the structured readiness report and explain the most important next steps.",
    ].join("\n");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!formIsValid || isBusy) return;

    clearError();
    void sendMessage({ text: buildPrompt(false) });
  }

  function handleFailureDemo() {
    if (isBusy) return;

    clearError();
    void sendMessage({ text: buildPrompt(true) });
  }

  async function retryLastResponse() {
    if (!error || isBusy || retryLock.current) return;

    retryLock.current = true;
    setIsRetrying(true);
    clearError();

    try {
      await regenerate();
    } catch (retryError) {
      console.error("Assessment retry failed:", retryError);
    } finally {
      retryLock.current = false;
      setIsRetrying(false);
    }
  }

  function handleRateLimitDemo() {
    if (isBusy) return;

    clearError();
    void sendMessage(
      { text: "Run the development rate-limit demonstration. Do not call the project tool." },
      { body: { fe08TestScenario: "rate-limit" } }
    );
  }

  function clearResults() {
    if (isBusy) return;
    setMessages([]);
    clearError();
  }

  const hasAssistantOutput = messages.some(
    (message) =>
      message.role === "assistant" &&
      message.parts.some(
        (part) =>
          part.type === "text" ||
          part.type === "tool-scoreProjectReadiness"
      )
  );

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <a href="/" className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-700 text-white shadow-sm">
              <Sparkles size={20} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold tracking-tight">
                Project Readiness Studio
              </span>
              <span className="hidden text-[11px] text-slate-500 sm:block">
                An AI-assisted engineering workspace
              </span>
            </span>
          </a>

          <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-5">
            <a
              href="#assessment"
              className="hidden text-sm font-medium text-slate-600 hover:text-violet-700 sm:inline"
            >
              Assessment
            </a>
            <a
              href="#how-it-works"
              className="hidden text-sm font-medium text-slate-600 hover:text-violet-700 sm:inline"
            >
              How it works
            </a>
            <a
              href="/chat"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800 sm:text-sm"
            >
              <MessageSquareText size={15} />
              <span>AI chat</span>
            </a>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-violet-100 bg-white">
        <div className="pointer-events-none absolute -right-24 -top-32 size-96 rounded-full bg-violet-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-48 left-1/3 size-96 rounded-full bg-sky-100/60 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:px-8 lg:py-20">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-800">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              AI-POWERED PROJECT REVIEW
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Know what&apos;s ready.
              <span className="block text-violet-700">
                See what&apos;s next.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Turn your project details into a practical readiness report.
              Review your progress, spot missing delivery essentials, and get
              clear next steps before you share or ship your work.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#assessment"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
              >
                Start an assessment <ArrowRight size={17} />
              </a>
              <a
                href="#how-it-works"
                className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
              >
                How it works
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <span className="grid size-10 place-items-center rounded-xl bg-violet-100 text-violet-700">
                <ClipboardCheck size={20} />
              </span>
              <p className="mt-5 text-2xl font-bold tracking-tight">5</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Readiness checks
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <span className="grid size-10 place-items-center rounded-xl bg-sky-100 text-sky-700">
                <Activity size={20} />
              </span>
              <p className="mt-5 text-2xl font-bold tracking-tight">0–100</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Transparent score
              </p>
            </div>
            <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <p className="text-sm font-bold">Evidence-first evaluation</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Scores are calculated from confirmed project details, not
                    invented claims.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="assessment"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
      >
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-700">
              Project workspace
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Run a readiness assessment
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Add the facts you can confirm. The assessment will turn them into
              a score, evaluation checks, and recommended next actions.
            </p>
          </div>

          <button
            type="button"
            onClick={clearResults}
            disabled={isBusy || messages.length === 0}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs font-semibold text-slate-500 transition hover:bg-white hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RefreshCcw size={14} /> Clear results
          </button>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
              <span className="grid size-10 place-items-center rounded-xl bg-violet-100 text-violet-700">
                <FileText size={19} />
              </span>
              <div>
                <h3 className="text-base font-bold">Project details</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Tell us what has actually been completed.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="project-name"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Project name
                </label>
                <input
                  id="project-name"
                  name="projectName"
                  value={projectName}
                  onChange={(event) => setProjectName(event.target.value)}
                  minLength={2}
                  maxLength={60}
                  required
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  placeholder="e.g. Task Planner"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="project-summary"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    What does your project do?
                  </label>
                  <span className="text-[11px] tabular-nums text-slate-400">
                    {projectSummary.length}/500
                  </span>
                </div>
                <textarea
                  id="project-summary"
                  name="projectSummary"
                  value={projectSummary}
                  onChange={(event) => setProjectSummary(event.target.value)}
                  minLength={20}
                  maxLength={500}
                  required
                  rows={4}
                  className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  placeholder="Describe its purpose, main features, and intended users…"
                />
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Use 20–500 characters. Include only confirmed details.
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="milestones"
                    className="text-sm font-semibold text-slate-800"
                  >
                    Completed milestones
                  </label>
                  <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-bold tabular-nums text-violet-800">
                    {completedMilestones} / 5
                  </span>
                </div>
                <input
                  id="milestones"
                  name="completedMilestones"
                  type="range"
                  min="0"
                  max="5"
                  step="1"
                  value={completedMilestones}
                  onChange={(event) =>
                    setCompletedMilestones(Number(event.target.value))
                  }
                  className="w-full accent-violet-700"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>0 complete</span>
                  <span>5 complete</span>
                </div>
              </div>

              <fieldset className="space-y-3">
                <legend className="mb-3 text-sm font-semibold text-slate-800">
                  Confirm project essentials
                </legend>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-violet-200 hover:bg-violet-50/40">
                  <input
                    type="checkbox"
                    checked={hasAutomatedTests}
                    onChange={(event) =>
                      setHasAutomatedTests(event.target.checked)
                    }
                    className="mt-0.5 size-4 rounded accent-violet-700"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">
                      Automated tests are in place
                    </span>
                    <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                      Important flows have repeatable automated checks.
                    </span>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-violet-200 hover:bg-violet-50/40">
                  <input
                    type="checkbox"
                    checked={hasReadme}
                    onChange={(event) => setHasReadme(event.target.checked)}
                    className="mt-0.5 size-4 rounded accent-violet-700"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">
                      README documentation is available
                    </span>
                    <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                      Setup, architecture, and usage are documented.
                    </span>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-violet-200 hover:bg-violet-50/40">
                  <input
                    type="checkbox"
                    checked={hasPublicDeployment}
                    onChange={(event) =>
                      setHasPublicDeployment(event.target.checked)
                    }
                    className="mt-0.5 size-4 rounded accent-violet-700"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">
                      Public deployment is working
                    </span>
                    <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                      The application can be opened without signing in.
                    </span>
                  </span>
                </label>
              </fieldset>

              <div className="space-y-3 border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={!formIsValid || isBusy}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isBusy ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Assessing project…
                    </>
                  ) : (
                    <>
                      <WandSparkles size={17} />
                      Assess project readiness
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleFailureDemo}
                  disabled={!formIsValid || isBusy}
                  className="min-h-10 w-full rounded-xl border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Test the tool error state
                </button>
                <button
                  type="button"
                  onClick={handleRateLimitDemo}
                  disabled={isBusy}
                  className="min-h-10 w-full rounded-xl border border-amber-200 px-4 py-2.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Simulate a 429 rate limit
                </button>
                <p className="text-center text-[11px] leading-5 text-slate-400">
                  The error test deliberately asks the server tool to fail. It
                  does not change your project data.
                </p>
              </div>
            </div>
          </form>

          <section
            aria-labelledby="results-heading"
            aria-live="polite"
            className="min-h-[520px] rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Activity size={19} />
                </span>
                <div>
                  <h3 id="results-heading" className="text-base font-bold">
                    Assessment results
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Your report appears here.
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                Live output
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
              >
                <p className="font-bold">Your assessment was interrupted.</p>
                <p className="mt-1 text-xs leading-5">
                  {getFriendlyChatError(error)}
                </p>
                <button
                  type="button"
                  onClick={retryLastResponse}
                  disabled={isBusy || isRetrying}
                  className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-rose-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isRetrying ? (
                    <LoaderCircle size={14} className="animate-spin" />
                  ) : (
                    <RefreshCcw size={14} />
                  )}
                  {isRetrying ? "Retrying…" : "Retry failed assessment"}
                </button>
              </div>
            )}

            {!hasAssistantOutput && !isBusy && !error && (
              <div className="flex min-h-[390px] flex-col items-center justify-center py-10 text-center">
                <span className="grid size-16 place-items-center rounded-2xl bg-violet-50 text-violet-700">
                  <ClipboardCheck size={29} />
                </span>
                <h4 className="mt-5 text-lg font-bold text-slate-900">
                  Your report starts here
                </h4>
                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Complete the project details and run an assessment. Your
                  score, evidence checks, and recommendations will appear in
                  this panel.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {["Project scope", "Automated tests", "Documentation", "Deployment"].map(
                    (item) => (
                      <span
                        key={item}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-500"
                      >
                        {item}
                      </span>
                    )
                  )}
                </div>
              </div>
            )}

            {messages.map((message) =>
              message.role === "assistant" ? (
                <div key={message.id} className="pt-4">
                  {message.parts.map((part, index) => {
                    if (part.type === "text" && part.text.trim()) {
                      return (
                        <p
                          key={`${message.id}-text-${index}`}
                          className="mb-3 whitespace-pre-wrap text-sm leading-7 text-slate-600"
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
              ) : null
            )}

            {isBusy && (
              <div role="status" aria-live="polite" aria-busy="true" className="mt-5">
                <div className="flex items-center gap-3 rounded-xl border border-violet-200 bg-violet-50 p-4 text-sm text-violet-800">
                  <LoaderCircle size={17} className="animate-spin" />
                  <span className="flex-1">
                    AI is reviewing the supplied project evidence…
                  </span>
                  <button
                    type="button"
                    onClick={stop}
                    className="rounded-lg border border-violet-200 bg-white px-3 py-1.5 text-xs font-semibold text-violet-800 hover:bg-violet-100"
                  >
                    Stop
                  </button>
                </div>
                <div aria-hidden="true" className="mt-4 animate-pulse space-y-3">
                  <div className="h-16 rounded-xl bg-slate-100" />
                  <div className="h-10 rounded-lg bg-slate-100" />
                  <div className="h-10 rounded-lg bg-slate-100" />
                  <div className="h-20 rounded-xl bg-slate-100" />
                </div>
              </div>
            )}

            {!isBusy && messages.length > 0 && !error && (
              <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-[11px] text-slate-400">
                <CheckCircle2 size={13} className="text-emerald-600" />
                Assessment activity is shown above.
              </div>
            )}
          </section>
        </div>
      </section>

      <section
        id="how-it-works"
        className="border-y border-slate-200 bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-700">
              Simple by design
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
              From project facts to practical next steps.
            </h2>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 p-5">
              <span className="grid size-10 place-items-center rounded-xl bg-violet-100 text-violet-700">
                <FileText size={19} />
              </span>
              <h3 className="mt-4 text-sm font-bold">01. Share evidence</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Describe the project and confirm what is complete. Unknown
                items are not treated as successful.
              </p>
            </article>
            <article className="rounded-2xl border border-slate-200 p-5">
              <span className="grid size-10 place-items-center rounded-xl bg-sky-100 text-sky-700">
                <Bot size={19} />
              </span>
              <h3 className="mt-4 text-sm font-bold">02. Run the review</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                The AI selects a typed server-side tool. Zod validates the
                inputs and the server calculates a consistent checklist score.
              </p>
            </article>
            <article className="rounded-2xl border border-slate-200 p-5">
              <span className="grid size-10 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                <Rocket size={19} />
              </span>
              <h3 className="mt-4 text-sm font-bold">03. Improve and ship</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Review the checks, work through recommendations, and reassess
                when your project changes.
              </p>
            </article>
          </div>
        </div>
      </section>

      <footer className="bg-[#111827] text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-bold text-white">
              Project Readiness Studio
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Built by Chiranjeevi Peddikotla · Frontend AI Engineering Capstone
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a
              href="/chat"
              className="inline-flex items-center gap-1.5 hover:text-white"
            >
              <MessageSquareText size={14} /> Chat
            </a>
            <a
              href="https://github.com/peddikotlachiranjeevi"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-white"
            >
              <ExternalLink size={14} /> ExternalLink
            </a>
            <span className="text-slate-500">AI-assisted · Evidence-first</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
