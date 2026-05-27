import type { DataRequest } from "../../core/models/data-request.js";
import type { FetchPlan } from "../../core/models/fetch-plan.js";
import { PlanningError } from "../../core/errors/statfetch-error.js";
import type { EstatApiClient } from "../../infrastructure/providers/estat/client/estat-api-client.js";
import { searchTables } from "../../infrastructure/providers/estat/services/search-tables.js";
import { resolveFiltersFromMetadata } from "../../infrastructure/providers/estat/services/resolve-filters.js";
import { readLabel } from "../../infrastructure/providers/estat/services/estat-helpers.js";
import { scoreMetadataCandidate } from "../../infrastructure/providers/estat/services/score-metadata-candidate.js";

export async function planEstatRequest(
  client: EstatApiClient,
  request: DataRequest
): Promise<FetchPlan> {
  const statsDataId = request.statsDataId ?? await resolveStatsDataId(client, request);
  const metadata = await client.getMetaInfo({
    statsDataId
  });

  const resolved = resolveFiltersFromMetadata(
    {
      ...request,
      statsDataId
    },
    metadata
  );

  const plan: FetchPlan = {
    provider: "estat",
    statsDataId,
    filters: resolved.filters,
    requestParams: {
      ...resolved.requestParams,
      statsDataId
    },
    unresolved: resolved.unresolved,
    warnings: resolved.warnings,
    includeMetadata: request.includeMetadata !== false
  };

  const tableName =
    resolved.tableName ||
    readLabel(metadata.GET_META_INFO.METADATA_INF?.TABLE_INF?.TITLE) ||
    metadata.GET_META_INFO.METADATA_INF?.TABLE_INF?.STATISTICS_NAME;

  if (tableName) {
    plan.tableName = tableName;
  }

  return plan;
}

async function resolveStatsDataId(client: EstatApiClient, request: DataRequest): Promise<string> {
  const candidates = await searchTables(client, request);
  const topCandidates = candidates.slice(0, 20);

  let best:
    | {
        statsDataId: string;
        score: number;
      }
    | undefined;

  for (const candidate of topCandidates) {
    try {
      const metadata = await client.getMetaInfo({
        statsDataId: candidate.statsDataId
      });
      const score = scoreMetadataCandidate(request, metadata);

      if (!best || score > best.score) {
        best = {
          statsDataId: candidate.statsDataId,
          score
        };
      }
    } catch {
      continue;
    }
  }

  if (best) {
    return best.statsDataId;
  }

  const first = candidates[0];
  if (!first) {
    throw new PlanningError("No e-Stat table candidates matched the request.");
  }

  return first.statsDataId;
}
