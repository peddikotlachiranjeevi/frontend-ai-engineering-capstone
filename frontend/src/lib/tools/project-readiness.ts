import "server-only";

import { tool } from "ai";
import {
  projectReadinessInputSchema,
  projectReadinessOutputSchema,
} from "./project-readiness-schema";

export const scoreProjectReadinessTool = tool({
  description:
    "Evaluate a software project's delivery readiness using its confirmed summary, tests, documentation, deployment, and completed milestones. Use this tool when the user asks to score, assess, or review project readiness. Do not invent evidence. Treat unconfirmed checks as false. Only simulate an error when the user explicitly requests a failure test.",

  inputSchema: projectReadinessInputSchema,
  outputSchema: projectReadinessOutputSchema,

  execute: async (input) => {
    if (input.simulateFailure === true) {
      throw new Error(
        "Intentional demonstration failure: the project readiness service was asked to simulate an error."
      );
    }

    const summaryPoints =
      input.projectSummary.length >= 120
        ? 10
        : input.projectSummary.length >= 60
          ? 5
          : 0;

    const score =
      summaryPoints +
      (input.hasAutomatedTests ? 25 : 0) +
      (input.hasReadme ? 20 : 0) +
      (input.hasPublicDeployment ? 20 : 0) +
      input.completedMilestones * 5;

    const checks = [
      {
        label: "Project scope",
        status: summaryPoints === 10 ? "passed" as const : "attention" as const,
        detail:
          summaryPoints === 10
            ? "The project summary provides useful implementation context."
            : "Add more detail about the project's purpose, features, and users.",
      },
      {
        label: "Automated tests",
        status: input.hasAutomatedTests ? "passed" as const : "attention" as const,
        detail: input.hasAutomatedTests
          ? "Automated tests are confirmed."
          : "Automated tests have not been confirmed.",
      },
      {
        label: "Documentation",
        status: input.hasReadme ? "passed" as const : "attention" as const,
        detail: input.hasReadme
          ? "Project documentation is confirmed."
          : "Add a README explaining setup, features, and usage.",
      },
      {
        label: "Public deployment",
        status: input.hasPublicDeployment ? "passed" as const : "attention" as const,
        detail: input.hasPublicDeployment
          ? "A public deployment is confirmed."
          : "Publish a working preview so others can evaluate the project.",
      },
      {
        label: "Milestone progress",
        status: input.completedMilestones >= 4 ? "passed" as const : "attention" as const,
        detail: `${input.completedMilestones} of 5 milestones are marked complete.`,
      },
    ];

    const recommendations: string[] = [];

    if (summaryPoints < 10) {
      recommendations.push("Expand the project summary with its main features and intended users.");
    }
    if (!input.hasAutomatedTests) {
      recommendations.push("Add automated tests for important user flows and core logic.");
    }
    if (!input.hasReadme) {
      recommendations.push("Create a README with installation, setup, and usage instructions.");
    }
    if (!input.hasPublicDeployment) {
      recommendations.push("Deploy a public preview and verify it works without authentication.");
    }
    if (input.completedMilestones < 4) {
      recommendations.push("Complete and document the remaining project milestones.");
    }
    if (recommendations.length === 0) {
      recommendations.push("Keep the project documented and maintain its tests and deployment.");
    }

    const readiness =
      score >= 85
        ? "Ready for review"
        : score >= 65
          ? "Nearly ready"
          : "Needs more work";

    return projectReadinessOutputSchema.parse({
      projectName: input.projectName,
      score,
      readiness,
      summary:
        `The project scored ${score}/100 using the evidence supplied. ` +
        "This is a transparent checklist estimate, not an automated code audit.",
      checks,
      recommendations,
    });
  },
});
