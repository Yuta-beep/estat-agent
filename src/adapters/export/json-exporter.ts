import type { FetchResult } from "../../core/models/fetch-result.js";

export function toJson(result: FetchResult): string {
  return JSON.stringify(result, null, 2);
}
