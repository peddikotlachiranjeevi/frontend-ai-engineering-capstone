import type { UIMessage } from "ai";
import type {
  ProjectReadinessInput,
  ProjectReadinessOutput,
} from "./tools/project-readiness-schema";

export type AppTools = {
  scoreProjectReadiness: {
    input: ProjectReadinessInput;
    output: ProjectReadinessOutput;
  };
};

export type AppUIMessage = UIMessage<never, never, AppTools>;

export type ScoreProjectReadinessPart = Extract<
  AppUIMessage["parts"][number],
  { type: "tool-scoreProjectReadiness" }
>;
