import type { FetchPlan } from "../../../../core/models/fetch-plan.js";
import type { NormalizedRecord } from "../../../../core/models/fetch-result.js";
import type { GetStatsDataResponse } from "../schemas/get-stats-data.js";
import { extractAxes } from "../services/estat-helpers.js";

function readText(node: unknown): string | undefined {
  if (typeof node === "string") {
    return node;
  }

  if (node && typeof node === "object" && "$" in node) {
    const value = (node as { $?: unknown }).$;
    return typeof value === "string" ? value : undefined;
  }

  return undefined;
}

export function normalizeStatsDataResponse(
  response: GetStatsDataResponse,
  plan: FetchPlan
): NormalizedRecord[] {
  const statisticalData = response.GET_STATS_DATA.STATISTICAL_DATA;

  if (!statisticalData?.DATA_INF?.VALUE?.length) {
    return [];
  }

  const tableName =
    readText(statisticalData.TABLE_INF?.TITLE) ??
    statisticalData.TABLE_INF?.STATISTICS_NAME ??
    plan.tableName ??
    plan.statsDataId;

  const retrievedAt = response.GET_STATS_DATA.RESULT.DATE;
  const axes = extractAxes(response);
  const areaMap = new Map(
    axes.find((axis) => axis.id.toLowerCase() === "area")?.values.map((value) => [value.code, value.name]) ?? []
  );
  const timeMap = new Map(
    axes.find((axis) => axis.id.toLowerCase() === "time")?.values.map((value) => [value.code, value.name]) ?? []
  );

  return statisticalData.DATA_INF.VALUE.map((value) => {
    const valueWarnings: string[] = [];
    const rawValue = value.$;
    const missing = rawValue === undefined || rawValue === null || rawValue === "" || ["...", "-", "X", "x", "…"].includes(rawValue);

    if (missing) {
      valueWarnings.push("Value is missing.");
    }

    const record: NormalizedRecord = {
      sourceProvider: "estat",
      statsDataId: plan.statsDataId,
      tableName,
      retrievedAt,
      requestConditions: plan.requestParams,
      value: rawValue ?? null,
      unit: value["@unit"] ?? null,
      missing,
      warnings: valueWarnings,
      status: missing ? "missing" : plan.unresolved.length > 0 ? "partial" : "complete"
    };

    if (value["@time"]) {
      record.year = timeMap.get(value["@time"]) ?? value["@time"];
    }

    if (value["@area"]) {
      record.regionCode = value["@area"];
      const regionName = areaMap.get(value["@area"]);
      if (regionName) {
        record.regionName = regionName;
      }
    }

    return record;
  });
}
