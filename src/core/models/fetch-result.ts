import type { FetchPlan } from "./fetch-plan.js";
import type { FetchStatus, ProviderName, RecordStatus } from "./provider.js";

export interface NormalizedRecord {
  sourceProvider: ProviderName;
  statsDataId: string;
  tableName: string;
  retrievedAt: string;
  requestConditions: Record<string, unknown>;
  year?: string;
  regionCode?: string;
  regionName?: string;
  value?: string | number | null;
  unit?: string | null;
  missing: boolean;
  warnings: string[];
  status: RecordStatus;
}

export interface FetchResult {
  status: FetchStatus;
  warnings: string[];
  missingInfo: string[];
  plan: FetchPlan;
  records: NormalizedRecord[];
  raw?: unknown;
}
