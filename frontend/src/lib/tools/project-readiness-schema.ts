import { z } from "zod";

export const projectReadinessInputSchema = z.object({
  projectName: z.string().trim().min(2).max(60)
    .describe("Name of the project being evaluated"),
  projectSummary: z.string().trim().min(20).max(500)
    .describe("A factual summary of the project and its current features"),
  completedMilestones: z.number().int().min(0).max(5)
    .describe("Number of completed milestones, from zero to five"),
  hasAutomatedTests: z.boolean()
    .describe("True only when automated tests are confirmed"),
  hasReadme: z.boolean()
    .describe("True only when project documentation is confirmed"),
  hasPublicDeployment: z.boolean()
    .describe("True only when a public deployment is confirmed"),
  simulateFailure: z.boolean().optional()
    .describe("Set true only when the user explicitly asks to test the tool error state"),
});

export const projectReadinessOutputSchema = z.object({
  projectName: z.string(),
  score: z.number().int().min(0).max(100),
  readiness: z.enum([
    "Ready for review",
    "Nearly ready",
    "Needs more work",
  ]),
  summary: z.string(),
  checks: z.array(
    z.object({
      label: z.string(),
      status: z.enum(["passed", "attention"]),
      detail: z.string(),
    })
  ),
  recommendations: z.array(z.string()),
});

export type ProjectReadinessInput =
  z.infer<typeof projectReadinessInputSchema>;

export type ProjectReadinessOutput =
  z.infer<typeof projectReadinessOutputSchema>;
