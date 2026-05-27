import type { GeographyLevel, TimeMode } from "./data-request.js";
import type { OutputFormat, ProviderName } from "./provider.js";

export interface RequestDimensionConstraint {
  axisHint?: string;
  axisName?: string;
  valueText?: string;
  valueCode?: string;
  axisValue?: string;
  axisCode?: string;
  required?: boolean;
}

export interface PartialDataRequest {
  provider?: ProviderName;
  indicator?: string;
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
  dimensions?: RequestDimensionConstraint[];
  format?: OutputFormat;
  strict?: boolean;
  includeMetadata?: boolean;
}
