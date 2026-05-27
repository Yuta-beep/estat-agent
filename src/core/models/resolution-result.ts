import type { FetchPlan } from "./fetch-plan.js";
import type { TableCandidate } from "./table-candidate.js";
import type { TableInspection } from "./table-inspection.js";

export type ResolutionStatus = "resolved" | "needs_clarification" | "ambiguous";

interface ResolutionBase {
  status: ResolutionStatus;
  warnings: string[];
  candidateTables: TableCandidate[];
}

export interface ResolvedRequestResult extends ResolutionBase {
  status: "resolved";
  plan: FetchPlan;
  inspection: TableInspection;
}

export interface ClarificationRequestResult extends ResolutionBase {
  status: "needs_clarification";
  unresolved: string[];
  suggestedQuestions: string[];
}

export interface AmbiguousRequestResult extends ResolutionBase {
  status: "ambiguous";
  inspections?: TableInspection[];
  suggestedQuestions: string[];
}

export type ResolutionResult =
  | ResolvedRequestResult
  | ClarificationRequestResult
  | AmbiguousRequestResult;
