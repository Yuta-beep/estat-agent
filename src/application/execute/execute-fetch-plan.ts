import type { FetchPlan } from "../../core/models/fetch-plan.js";
import type { FetchResult, NormalizedRecord } from "../../core/models/fetch-result.js";
import type { EstatApiClient } from "../../infrastructure/providers/estat/client/estat-api-client.js";
import { normalizeStatsDataResponse } from "../../infrastructure/providers/estat/mappers/statsdata-to-records.js";

export async function executeFetchPlan(
  client: EstatApiClient,
  plan: FetchPlan
): Promise<FetchResult> {
  const raw = await client.getStatsData(plan.requestParams);
  const records = normalizeStatsDataResponse(raw, plan);

  return {
    status: deriveFetchStatus(records, plan.unresolved),
    warnings: [...plan.warnings],
    missingInfo: [...plan.unresolved],
    plan,
    records,
    raw
  };
}

function deriveFetchStatus(records: NormalizedRecord[], unresolved: string[]): FetchResult["status"] {
  if (records.length === 0) {
    return "failed";
  }

  if (unresolved.length > 0 || records.some((record) => record.status !== "complete")) {
    return "partial";
  }

  return "complete";
}
