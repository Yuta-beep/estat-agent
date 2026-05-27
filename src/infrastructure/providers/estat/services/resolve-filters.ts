import type { DataRequest } from "../../../../core/models/data-request.js";
import type { FetchPlan, ResolvedFilter } from "../../../../core/models/fetch-plan.js";
import type { GetMetaInfoResponse } from "../schemas/get-meta-info.js";
import {
  extractAxes,
  extractYear,
  findAxis,
  isAreaLikeAxis,
  isYearLikeAxis,
  normalizeText,
  readLabel,
  type EstatAxis,
  type EstatClassValue
} from "./estat-helpers.js";

const PREFECTURES = new Set([
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
  "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
  "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県",
  "岐阜県", "静岡県", "愛知県", "三重県",
  "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
  "鳥取県", "島根県", "岡山県", "広島県", "山口県",
  "徳島県", "香川県", "愛媛県", "高知県",
  "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"
]);

export interface ResolvedEstatPlan {
  tableName: string;
  filters: ResolvedFilter[];
  requestParams: FetchPlan["requestParams"];
  warnings: string[];
  unresolved: string[];
}

function matchByName(values: EstatClassValue[], names: string[]): EstatClassValue[] {
  const normalizedNames = names.map(normalizeText);
  return values.filter((value) => normalizedNames.some((name) => normalizeText(value.name) === name || normalizeText(value.name).includes(name)));
}

function selectPrefectureValues(axis: EstatAxis): EstatClassValue[] {
  const prefectures = axis.values.filter((value) => PREFECTURES.has(value.name));
  return prefectures.length > 0 ? prefectures : axis.values.filter((value) => /都|道|府|県$/.test(value.name));
}

function resolveAreaFilter(request: DataRequest, axes: EstatAxis[]): ResolvedFilter | undefined {
  const areaAxis = findAxis(axes, isAreaLikeAxis);
  if (!areaAxis) {
    return undefined;
  }

  let selected: EstatClassValue[] = [];

  if (request.geography?.codes?.length) {
    selected = areaAxis.values.filter((value) => request.geography?.codes?.includes(value.code));
  } else if (request.geography?.names?.length) {
    selected = matchByName(areaAxis.values, request.geography.names);
  } else if (request.geography?.level === "prefecture") {
    selected = selectPrefectureValues(areaAxis);
  }

  if (selected.length === 0) {
    return undefined;
  }

  return {
    axisId: areaAxis.id,
    codes: selected.map((value) => value.code),
    labels: selected.map((value) => value.name)
  };
}

function resolveTimeFilter(request: DataRequest, axes: EstatAxis[]): ResolvedFilter | undefined {
  const timeAxis = findAxis(axes, isYearLikeAxis);
  if (!timeAxis) {
    return undefined;
  }

  let selected: EstatClassValue[] = [];

  if (request.time?.values?.length) {
    const wanted = new Set(request.time.values);
    selected = timeAxis.values.filter((value) => wanted.has(value.code) || wanted.has(value.name) || (extractYear(value) !== undefined && wanted.has(String(extractYear(value)))));
  } else if (request.time?.from && request.time?.to) {
    const from = Number(request.time.from);
    const to = Number(request.time.to);
    selected = timeAxis.values.filter((value) => {
      const year = extractYear(value);
      return year !== undefined && year >= from && year <= to;
    });
  }

  if (selected.length === 0) {
    return undefined;
  }

  return {
    axisId: timeAxis.id,
    codes: selected.map((value) => value.code),
    labels: selected.map((value) => value.name)
  };
}

function resolveDimensionFilters(request: DataRequest, axes: EstatAxis[]): ResolvedFilter[] {
  if (!request.dimensions?.length) {
    return [];
  }

  const filters: ResolvedFilter[] = [];

  for (const dimension of request.dimensions) {
    const axis = axes.find((candidate) =>
      normalizeText(candidate.id) === normalizeText(dimension.axisName) ||
      normalizeText(candidate.name).includes(normalizeText(dimension.axisName))
    );

    if (!axis) {
      continue;
    }

    const selected = axis.values.filter((value) =>
      (dimension.axisCode && value.code === dimension.axisCode) ||
      (dimension.axisValue && normalizeText(value.name).includes(normalizeText(dimension.axisValue)))
    );

    if (selected.length > 0) {
      filters.push({
        axisId: axis.id,
        codes: selected.map((value) => value.code),
        labels: selected.map((value) => value.name)
      });
    }
  }

  return filters;
}

function pickDefaultAxisValue(request: DataRequest, axis: EstatAxis): EstatClassValue | undefined {
  const priorityPatterns = request.indicator.includes("65歳以上")
    ? [/65歳以上/, /老年人口/]
    : [/総人口/, /男女計/, /^総数$/, /^計$/, /総計/, /^人口$/, /全国/];

  for (const pattern of priorityPatterns) {
    const found = axis.values.find((value) => pattern.test(value.name));
    if (found) {
      return found;
    }
  }

  return undefined;
}

function resolveDefaultCategoryFilters(
  request: DataRequest,
  axes: EstatAxis[],
  existingAxisIds: Set<string>
): ResolvedFilter[] {
  const filters: ResolvedFilter[] = [];

  for (const axis of axes) {
    if (existingAxisIds.has(axis.id)) {
      continue;
    }

    if (isAreaLikeAxis(axis) || isYearLikeAxis(axis)) {
      continue;
    }

    const defaultValue = pickDefaultAxisValue(request, axis);
    if (!defaultValue) {
      continue;
    }

    filters.push({
      axisId: axis.id,
      codes: [defaultValue.code],
      labels: [defaultValue.name]
    });
  }

  return filters;
}

export function resolveFiltersFromMetadata(
  request: DataRequest,
  metadata: GetMetaInfoResponse
): ResolvedEstatPlan {
  const axes = extractAxes(metadata);
  const warnings: string[] = [];
  const unresolved: string[] = [];
  const filters: ResolvedFilter[] = [];

  const areaFilter = resolveAreaFilter(request, axes);
  if (areaFilter) {
    filters.push(areaFilter);
  } else if (request.geography) {
    unresolved.push("geography");
    warnings.push("Failed to resolve geography against e-Stat metadata.");
  }

  const timeFilter = resolveTimeFilter(request, axes);
  if (timeFilter) {
    filters.push(timeFilter);
  } else if (request.time) {
    unresolved.push("time");
    warnings.push("Failed to resolve time conditions against e-Stat metadata.");
  }

  const dimensionFilters = resolveDimensionFilters(request, axes);
  if (request.dimensions?.length && dimensionFilters.length < request.dimensions.length) {
    unresolved.push("dimensions");
    warnings.push("One or more requested dimensions could not be resolved from metadata.");
  }
  filters.push(...dimensionFilters);

  const defaultFilters = resolveDefaultCategoryFilters(
    request,
    axes,
    new Set(filters.map((filter) => filter.axisId))
  );
  filters.push(...defaultFilters);

  const requestParams: FetchPlan["requestParams"] = {
    statsDataId: metadata.GET_META_INFO.METADATA_INF?.TABLE_INF?.["@id"] ?? "",
    metaGetFlg: request.includeMetadata === false ? "N" : "Y"
  };

  for (const filter of filters) {
    requestParams[toEstatFilterKey(filter.axisId)] = filter.codes;
  }

  return {
    tableName:
      readLabel(metadata.GET_META_INFO.METADATA_INF?.TABLE_INF?.TITLE) ??
      metadata.GET_META_INFO.METADATA_INF?.TABLE_INF?.STATISTICS_NAME ??
      request.statsDataId ??
      "",
    filters,
    requestParams,
    warnings,
    unresolved
  };
}

function toEstatFilterKey(axisId: string): string {
  const normalized = axisId.toLowerCase();
  if (normalized === "area") {
    return "cdArea";
  }

  if (normalized === "time") {
    return "cdTime";
  }

  if (normalized === "tab") {
    return "cdTab";
  }

  if (/^cat\d+$/i.test(axisId)) {
    return `cd${axisId.charAt(0).toUpperCase()}${axisId.slice(1)}`;
  }

  return `cd${axisId.charAt(0).toUpperCase()}${axisId.slice(1)}`;
}
