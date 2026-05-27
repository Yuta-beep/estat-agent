import type { ProviderName } from "./provider.js";

export interface ResolvedFilter {
  axisId: string;
  codes: string[];
  labels?: string[];
}

export interface FetchPlan {
  provider: ProviderName;
  statsDataId: string;
  tableName?: string;
  filters: ResolvedFilter[];
  requestParams: Record<string, string | string[] | number | boolean | undefined>;
  unresolved: string[];
  warnings: string[];
  includeMetadata: boolean;
}
