"use client";

import { useState } from "react";
import { ModalDialog } from "./ModalDialog";
import { AccessibleTabs } from "./AccessibleTabs";
import { Disclosure } from "./Disclosure";

export default function PlaygroundDemo() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-900">
      <div className="mx-auto max-w-4xl space-y-10">
        <header>
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-700">
            FE-05 · Accessibility playground
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Accessible component fundamentals
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Three interactive components built by hand in React and TypeScript,
            with keyboard and assistive-technology semantics.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-semibold">1. Modal dialog</h2>
          <p className="mb-5 text-sm text-slate-600">
            Open the dialog, then try Tab, Shift+Tab, and Escape. Focus should
            remain inside while open and return to this button when closed.
          </p>
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="rounded-lg bg-blue-700 px-5 py-3 font-medium text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Open modal dialog
          </button>
          <ModalDialog
            open={dialogOpen}
            title="A hand-built modal dialog"
            onClose={() => setDialogOpen(false)}
          >
            <p>
              This dialog has an accessible name, modal semantics, initial
              focus, a Tab and Shift+Tab focus trap, Escape-to-close behaviour,
              and focus restoration.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="rounded-lg bg-blue-700 px-4 py-2 text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                Done
              </button>
              <a
                href="#tabs-example"
                className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                Example link
              </a>
            </div>
          </ModalDialog>
        </section>

        <section
          id="tabs-example"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-2 text-xl font-semibold">2. Tabs</h2>
          <p className="mb-5 text-sm text-slate-600">
            Use Left and Right Arrow keys to move between tabs. Home and End
            move to the first and last tab.
          </p>
          <AccessibleTabs
            label="Accessibility topics"
            tabs={[
              {
                id: "keyboard",
                label: "Keyboard",
                content: (
                  <p>
                    The selected tab receives tabIndex 0. Arrow keys move
                    selection and focus, while Home and End jump to the
                    boundaries.
                  </p>
                ),
              },
              {
                id: "semantics",
                label: "Semantics",
                content: (
                  <p>
                    The tablist contains tabs. Each tab exposes
                    aria-selected and aria-controls, and the active tabpanel
                    references its tab with aria-labelledby.
                  </p>
                ),
              },
              {
                id: "testing",
                label: "Testing",
                content: (
                  <p>
                    Keyboard testing checks arrow wrapping, Home, End, Enter,
                    Space, and predictable focus movement.
                  </p>
                ),
              },
            ]}
          />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-semibold">3. Disclosure</h2>
          <p className="mb-5 text-sm text-slate-600">
            Focus the button and press Enter or Space to expand or collapse.
          </p>
          <Disclosure title="What is a disclosure widget?">
            A disclosure is a button that controls the visibility of a section
            of content. Its aria-expanded value communicates whether the
            controlled section is currently visible.
          </Disclosure>
        </section>

        <footer className="border-t border-slate-200 pt-5 text-sm text-slate-500">
          Hand-built React + TypeScript components · No component library used
          for these three widgets.
        </footer>
      </div>
    </main>
  );
}
