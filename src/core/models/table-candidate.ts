import type { ProviderName } from "./provider.js";

export interface TableCandidate {
  provider: ProviderName;
  statsDataId: string;
  title: string;
  statisticsName?: string;
  surveyDate?: string;
  openDate?: string;
  score?: number;
}
