import type { ProviderName } from "./provider.js";

export interface TableAxisValue {
  code: string;
  name: string;
  level?: string;
  unit?: string;
  parentCode?: string;
}

export interface TableAxis {
  id: string;
  name: string;
  description?: string;
  values: TableAxisValue[];
}

export interface TableInspection {
  provider: ProviderName;
  statsDataId: string;
  tableName: string;
  statisticsName?: string;
  surveyDate?: string;
  openDate?: string;
  axes: TableAxis[];
}
