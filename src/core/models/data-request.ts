import type { OutputFormat, ProviderName } from "./provider.js";
import type { RequestDimensionConstraint } from "./partial-data-request.js";

export type GeographyLevel = "national" | "prefecture" | "municipality" | "unknown";
export type TimeMode = "year" | "fiscalYear" | "range" | "latest" | "unknown";

export interface DataRequestDimension extends RequestDimensionConstraint {
  axisName: string;
}

export interface DataRequest {
  provider?: ProviderName;
  indicator: string;
  statsDataId?: string;
  geography?: {
    level?: GeographyLevel;
    names?: string[];
    codes?: string[];
  };
  time?: {
    mode?: TimeMode;
    from?: string;
    to?: string;
    values?: string[];
  };
  dimensions?: DataRequestDimension[];
  format: OutputFormat;
  strict?: boolean;
  includeMetadata?: boolean;
}
