import type { DataRequest } from "../../core/models/data-request.js";
import type { FetchPlan } from "../../core/models/fetch-plan.js";
import { PlanningError } from "../../core/errors/statfetch-error.js";

export function createFetchPlan(request: DataRequest): FetchPlan {
  if (!request.statsDataId) {
    throw new PlanningError(
      "MVP planner currently requires statsDataId. Table search and metadata-driven resolution will be added next."
    );
  }

  const warnings: string[] = [];
  const unresolved: string[] = [];

  if (!request.geography?.codes?.length && request.geography?.names?.length) {
    unresolved.push("geography.codes");
    warnings.push("Geography names were provided without resolved area codes.");
  }

  if (!request.time?.values?.length && request.time?.from && request.time?.to) {
    warnings.push("Time range was provided but not yet expanded to provider time codes.");
    unresolved.push("time.values");
  }

  const requestParams: Record<string, string | string[] | number | boolean | undefined> = {
    statsDataId: request.statsDataId,
    metaGetFlg: request.includeMetadata === false ? "N" : "Y"
  };

  if (request.geography?.codes?.length) {
    requestParams.cdArea = request.geography.codes;
  }

  if (request.time?.values?.length) {
    requestParams.cdTime = request.time.values;
  }

  const filters: FetchPlan["filters"] = [];

  if (request.geography?.codes?.length) {
    const areaFilter: FetchPlan["filters"][number] = {
      axisId: "area",
      codes: request.geography.codes
    };

    if (request.geography.names?.length) {
      areaFilter.labels = request.geography.names;
    }

    filters.push(areaFilter);
  }

  if (request.time?.values?.length) {
    filters.push({
      axisId: "time",
      codes: request.time.values
    });
  }

  return {
    provider: request.provider ?? "estat",
    statsDataId: request.statsDataId,
    filters,
    requestParams,
    unresolved,
    warnings,
    includeMetadata: request.includeMetadata !== false
  };
}
