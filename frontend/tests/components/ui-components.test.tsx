import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useChat } from "@ai-sdk/react";

import ChatInterface from "@/app/chat/chat-interface";
import ProjectReadinessStudio from "@/app/project-readiness-studio";
import { ProjectReadinessToolCard } from "@/app/chat/project-readiness-tool-card";
import type { AppUIMessage, ScoreProjectReadinessPart } from "@/lib/chat-types";

vi.mock("@ai-sdk/react", () => ({ useChat: vi.fn() }));

const mockedUseChat = vi.mocked(useChat);

function configureChat(overrides: Record<string, unknown> = {}) {
  const state = {
    messages: [],
    status: "ready",
    error: undefined,
    sendMessage: vi.fn(),
    regenerate: vi.fn().mockResolvedValue(undefined),
    stop: vi.fn(),
    setMessages: vi.fn(),
    clearError: vi.fn(),
    ...overrides,
  };
  mockedUseChat.mockReturnValue(state as never);
  return state;
}

function message(role: "user" | "assistant", parts: unknown[]) {
  return {
    id: `message-${role}`,
    role,
    parts,
  } as unknown as AppUIMessage;
}

function toolPart(state: string, extra: Record<string, unknown> = {}) {
  return {
    type: "tool-scoreProjectReadiness",
    toolCallId: "test-call",
    state,
    ...extra,
  } as unknown as ScoreProjectReadinessPart;
}

const input = {
  projectName: "Task Planner",
  projectSummary:
    "A task management application with authentication, task editing, filtering, and an API.",
  completedMilestones: 4,
  hasAutomatedTests: true,
  hasReadme: true,
  hasPublicDeployment: false,
};

const output = {
  projectName: "Task Planner",
  score: 92,
  readiness: "Ready for review" as const,
  summary: "The project has strong delivery fundamentals.",
  checks: [
    {
      label: "Automated tests",
      status: "passed" as const,
      detail: "Important flows have automated checks.",
    },
    {
      label: "Public deployment",
      status: "attention" as const,
      detail: "A public preview is not confirmed.",
    },
  ],
  recommendations: ["Publish a public preview.", "Capture test results."],
};

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  configureChat();
});

describe("Chat message renderer", () => {
  it("renders user and assistant text parts", async () => {
    configureChat({
      messages: [
        message("user", [{ type: "text", text: "Review my task planner." }]),
        message("assistant", [
          { type: "text", text: "I can review the confirmed project details." },
        ]),
      ],
    });

    render(<ChatInterface />);

    expect(await screen.findByText("Review my task planner.")).toBeVisible();
    expect(screen.getByText("I can review the confirmed project details.")).toBeVisible();
    expect(screen.getByRole("article", { name: "Your message" })).toBeVisible();
    expect(screen.getByRole("article", { name: "AI response" })).toBeVisible();
  });

  it("shows the pending thinking state", () => {
    configureChat({ status: "submitted" });
    render(<ChatInterface />);

    expect(screen.getByText("Thinking")).toBeVisible();
    expect(screen.getByRole("status")).toBeVisible();
  });

  it("renders partial assistant text while streaming", () => {
    configureChat({
      status: "streaming",
      messages: [
        message("assistant", [
          { type: "text", text: "Partial assistant response." },
        ]),
      ],
    });
    render(<ChatInterface />);

    expect(screen.getByText("Partial assistant response.")).toBeVisible();
    expect(screen.queryByText("Thinking")).not.toBeInTheDocument();
  });

  it("renders supported tool parts inside an assistant message", () => {
    configureChat({
      messages: [
        message("assistant", [
          toolPart("input-streaming", {
            input: { projectName: "Task Planner" },
          }),
        ]),
      ],
    });
    render(<ChatInterface />);

    expect(screen.getByText("Receiving project details")).toBeVisible();
    expect(screen.getByText("Task Planner")).toBeVisible();
  });

  it("ignores unsupported message parts without breaking text", () => {
    configureChat({
      messages: [
        message("assistant", [
          { type: "text", text: "Supported text content." },
          {
            type: "file",
            url: "https://example.test/file.pdf",
            mediaType: "application/pdf",
          },
        ]),
      ],
    });
    render(<ChatInterface />);

    expect(screen.getByText("Supported text content.")).toBeVisible();
  });

  it("shows a friendly error and retries the failed response", async () => {
    const user = userEvent.setup();
    const chat = configureChat({
      status: "error",
      error: new Error("Network request failed"),
    });
    render(<ChatInterface />);

    expect(screen.getByRole("alert")).toBeVisible();
    await user.click(
      screen.getByRole("button", { name: "Retry failed response" }),
    );

    expect(chat.clearError).toHaveBeenCalled();
    expect(chat.regenerate).toHaveBeenCalledTimes(1);
  });
});

describe("Project readiness form", () => {
  it("disables assessment when the project name is invalid", async () => {
    const user = userEvent.setup();
    const chat = configureChat();
    render(<ProjectReadinessStudio />);

    await user.clear(screen.getByLabelText("Project name"));

    expect(
      screen.getByRole("button", { name: /assess project readiness/i }),
    ).toBeDisabled();
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  it("submits validated project details through the mocked chat hook", async () => {
    const user = userEvent.setup();
    const chat = configureChat();
    render(<ProjectReadinessStudio />);

    await user.click(
      screen.getByRole("button", { name: /assess project readiness/i }),
    );

    expect(chat.sendMessage).toHaveBeenCalledTimes(1);
    const submitted = chat.sendMessage.mock.calls[0][0].text;
    expect(submitted).toContain("Project name: Demo Task Planner");
    expect(submitted).toContain("Completed milestones: 4");
  });
});

describe("Project readiness tool result", () => {
  it("renders streaming tool input", () => {
    render(
      <ProjectReadinessToolCard
        part={toolPart("input-streaming", {
          input: { projectName: "Task Planner" },
        })}
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Receiving project details");
    expect(screen.getByText("Task Planner")).toBeVisible();
  });

  it("renders validated tool input", () => {
    render(
      <ProjectReadinessToolCard
        part={toolPart("input-available", { input })}
      />,
    );

    expect(screen.getByText("Project details validated")).toBeVisible();
    expect(screen.getByText("Task Planner")).toBeVisible();
  });

  it("renders a successful readiness report", () => {
    render(
      <ProjectReadinessToolCard
        part={toolPart("output-available", { input, output })}
      />,
    );

    expect(screen.getByText("Project readiness report")).toBeVisible();
    expect(screen.getByText("Ready for review")).toBeVisible();
    expect(screen.getByText("92")).toBeVisible();
    expect(
      screen.getByRole("progressbar", { name: "Project readiness score" }),
    ).toHaveAttribute("aria-valuenow", "92");
    expect(screen.getByText("Publish a public preview.")).toBeVisible();
  });

  it("renders tool execution errors as an alert", () => {
    render(
      <ProjectReadinessToolCard
        part={toolPart("output-error", {
          errorText: "Simulated tool failure.",
        })}
      />,
    );

    expect(screen.getByRole("alert")).toBeVisible();
    expect(screen.getByText("Project readiness check failed")).toBeVisible();
    expect(screen.getByText("Simulated tool failure.")).toBeVisible();
  });
});