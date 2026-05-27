import type { FetchResult } from "../../core/models/fetch-result.js";

export function validateFetchResult(result: FetchResult): FetchResult {
  const warnings = [...result.warnings];
  const missingInfo = [...result.missingInfo];

  if (result.records.length === 0) {
    warnings.push("No records were returned.");
  }

  if (result.records.some((record) => record.missing)) {
    warnings.push("One or more records include missing values.");
  }

  const requestedAreaCodes = getRequestedCodes(result.plan.requestParams.cdArea);
  if (requestedAreaCodes.length > 0) {
    const returnedAreaCodes = new Set(result.records.map((record) => record.regionCode).filter(Boolean));
    const missingAreas = requestedAreaCodes.filter((code) => !returnedAreaCodes.has(code));
    if (missingAreas.length > 0) {
      warnings.push(`Requested area codes were not fully returned: ${missingAreas.join(", ")}`);
      missingInfo.push("area coverage");
    }
  }

  const requestedTimeCodes = getRequestedCodes(result.plan.requestParams.cdTime);
  if (requestedTimeCodes.length > 0) {
    const returnedTimes = new Set(result.records.map((record) => record.year).filter(Boolean));
    if (returnedTimes.size < requestedTimeCodes.length) {
      warnings.push(`Requested time values were not fully returned: expected ${requestedTimeCodes.length}, got ${returnedTimes.size}`);
      missingInfo.push("time coverage");
    }
  }

  return {
    ...result,
    warnings,
    missingInfo
  };
}

function getRequestedCodes(value: string | string[] | number | boolean | undefined): string[] {
  if (Array.isArray(value)) {
    return value.map(String);
  }

  if (typeof value === "string") {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }

  return [];
}
