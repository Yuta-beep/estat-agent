import type { GetMetaInfoResponse } from "../schemas/get-meta-info.js";
import type { GetStatsListResponse } from "../schemas/get-stats-list.js";
import type { GetStatsDataResponse } from "../schemas/get-stats-data.js";

export interface EstatTableSummary {
  statsDataId: string;
  title: string;
  statisticsName?: string;
  surveyDate?: string;
  openDate?: string;
  raw: unknown;
}

export interface EstatClassValue {
  code: string;
  name: string;
  level?: string;
  unit?: string;
  parentCode?: string;
}

export interface EstatAxis {
  id: string;
  name: string;
  description?: string;
  values: EstatClassValue[];
}

export function readLabel(node: unknown): string | undefined {
  if (typeof node === "string") {
    return node;
  }

  if (node && typeof node === "object" && "$" in node) {
    const value = (node as { $?: unknown }).$;
    return typeof value === "string" ? value : undefined;
  }

  return undefined;
}

export function extractTableSummaries(response: GetStatsListResponse): EstatTableSummary[] {
  const tables = response.GET_STATS_LIST.DATALIST_INF?.TABLE_INF ?? [];
  const summaries: EstatTableSummary[] = [];

  for (const table of tables) {
    const statsDataId = table["@id"];
    if (!statsDataId) {
      continue;
    }

    const summary: EstatTableSummary = {
      statsDataId,
      title: readLabel(table.TITLE) ?? table.STATISTICS_NAME ?? statsDataId,
      raw: table
    };

    if (table.STATISTICS_NAME) {
      summary.statisticsName = table.STATISTICS_NAME;
    }

    if (table.SURVEY_DATE) {
      summary.surveyDate = table.SURVEY_DATE;
    }

    if (table.OPEN_DATE) {
      summary.openDate = table.OPEN_DATE;
    }

    summaries.push(summary);
  }

  return summaries;
}

export function extractAxes(response: GetMetaInfoResponse | GetStatsDataResponse): EstatAxis[] {
  const classInf = "GET_META_INFO" in response
    ? response.GET_META_INFO.METADATA_INF?.CLASS_INF
    : response.GET_STATS_DATA.STATISTICAL_DATA?.CLASS_INF;

  if (!classInf?.CLASS_OBJ?.length) {
    return [];
  }

  return classInf.CLASS_OBJ.map((axis) => ({
    id: axis["@id"],
    name: axis["@name"],
    description: axis["@description"],
    values: axis.CLASS.map((item: typeof axis.CLASS[number]) => ({
      code: item["@code"],
      name: item["@name"],
      level: item["@level"],
      unit: item["@unit"],
      parentCode: item["@parentCode"]
    }))
  }));
}

export function findAxis(axes: EstatAxis[], predicate: (axis: EstatAxis) => boolean): EstatAxis | undefined {
  return axes.find(predicate);
}

export function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

export function extractYear(value: EstatClassValue): number | undefined {
  const match = `${value.code} ${value.name}`.match(/(19|20)\d{2}/);
  return match ? Number(match[0]) : undefined;
}

export function isYearLikeAxis(axis: EstatAxis): boolean {
  return axis.id.toLowerCase().includes("time") || axis.name.includes("時間") || axis.name.includes("年次") || axis.name.includes("年度");
}

export function isAreaLikeAxis(axis: EstatAxis): boolean {
  return axis.id.toLowerCase().includes("area") || axis.name.includes("地域") || axis.name.includes("地域区分");
}

export function isPopulationRelated(text: string): boolean {
  return text.includes("人口");
}
