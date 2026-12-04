"use client";

import { useId, useRef, useState, type ReactNode, type KeyboardEvent } from "react";

export type TabItem = {
  id: string;
  label: string;
  content: ReactNode;
};

type AccessibleTabsProps = {
  label: string;
  tabs: TabItem[];
};

export function AccessibleTabs({ label, tabs }: AccessibleTabsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const instanceId = useId();

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) {
    let nextIndex = currentIndex;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = (currentIndex + 1) % tabs.length;
        break;
      case "ArrowLeft":
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setActiveIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  }

  if (tabs.length === 0) return null;

  const activeTab = tabs[activeIndex];

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        aria-orientation="horizontal"
        className="flex flex-wrap gap-2 border-b border-slate-200"
      >
        {tabs.map((tab, index) => {
          const selected = index === activeIndex;
          const tabId = `${instanceId}-tab-${tab.id}`;
          const panelId = `${instanceId}-panel-${tab.id}`;

          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveIndex(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`rounded-t-lg px-4 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-blue-600 ${
                selected
                  ? "border-b-2 border-blue-700 text-blue-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        id={`${instanceId}-panel-${activeTab.id}`}
        role="tabpanel"
        aria-labelledby={`${instanceId}-tab-${activeTab.id}`}
        tabIndex={0}
        className="rounded-b-lg p-5 text-sm leading-6 text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        {activeTab.content}
      </div>
    </div>
  );
}
