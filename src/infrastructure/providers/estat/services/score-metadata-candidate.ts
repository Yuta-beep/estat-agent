import type { DataRequest } from "../../../../core/models/data-request.js";
import type { GetMetaInfoResponse } from "../schemas/get-meta-info.js";
import { extractAxes, extractYear, findAxis, isAreaLikeAxis, isYearLikeAxis, normalizeText, readLabel } from "./estat-helpers.js";

const PREFECTURE_COUNT = 47;

export function scoreMetadataCandidate(request: DataRequest, metadata: GetMetaInfoResponse): number {
  const axes = extractAxes(metadata);
  let score = 0;
  const indicator = request.indicator;
  const title =
    readLabel(metadata.GET_META_INFO.METADATA_INF?.TABLE_INF?.TITLE) ??
    metadata.GET_META_INFO.METADATA_INF?.TABLE_INF?.STATISTICS_NAME ??
    "";

  const timeAxis = findAxis(axes, isYearLikeAxis);
  if (timeAxis) {
    const years = timeAxis.values.map(extractYear).filter((year): year is number => year !== undefined);
    const maxYear = years.length > 0 ? Math.max(...years) : 0;
    score += maxYear / 1000;

    if (request.time?.from && request.time?.to) {
      const from = Number(request.time.from);
      const to = Number(request.time.to);
      const matchedYears = years.filter((year) => year >= from && year <= to);
      const needed = to - from + 1;
      score += matchedYears.length * 10;
      if (matchedYears.length === needed) {
        score += 50;
      } else if (matchedYears.length === 0) {
        score -= 80;
      }
    } else if (request.time?.values?.length) {
      const wanted = new Set(request.time.values);
      const matched = timeAxis.values.filter((value) => wanted.has(value.code) || wanted.has(value.name) || (extractYear(value) !== undefined && wanted.has(String(extractYear(value)))));
      score += matched.length * 10;
      if (matched.length === 0) {
        score -= 80;
      }
    } else {
      score += years.length > 0 ? 5 : 0;
    }
  }

  const areaAxis = findAxis(axes, isAreaLikeAxis);
  if (areaAxis) {
    if (request.geography?.names?.length) {
      const matched = areaAxis.values.filter((value) =>
        request.geography?.names?.some((name) => normalizeText(value.name).includes(normalizeText(name)))
      );
      score += matched.length * 8;
    } else if (request.geography?.level === "prefecture") {
      const prefectureLike = areaAxis.values.filter((value) => /都|道|府|県$/.test(value.name));
      if (prefectureLike.length >= PREFECTURE_COUNT) {
        score += 30;
      }
    }
  }

  if (request.dimensions?.length) {
    for (const dimension of request.dimensions) {
      const matched = axes.some((axis) =>
        axis.values.some((value) =>
          (dimension.axisCode && value.code === dimension.axisCode) ||
          (dimension.axisValue && normalizeText(value.name).includes(normalizeText(dimension.axisValue))) ||
          normalizeText(axis.name).includes(normalizeText(dimension.axisName))
        )
      );
      if (matched) {
        score += 12;
      }
    }
  }

  if (indicator.includes("人口")) {
    if (/割合|指数|比率|増加率|増減率/.test(title)) {
      score -= 120;
    }

    if (/総人口|人口/.test(title)) {
      score += 15;
    }

    const hasPersonUnit = axes.some((axis) => axis.values.some((value) => value.unit === "人"));
    if (hasPersonUnit) {
      score += 40;
    }
  }

  if (indicator.includes("65歳以上")) {
    const hasSeniorAxisValue = axes.some((axis) => axis.values.some((value) => /65歳以上|老年人口/.test(value.name)));
    if (hasSeniorAxisValue) {
      score += 60;
    } else {
      score -= 100;
    }
  }

  return score;
}
