import { z } from "zod";
import {
  estatClassInfSchema,
  estatNoteSchema,
  estatResultInfoSchema,
  estatResultSchema,
  estatTableInfoSchema,
  estatValueSchema
} from "./common.js";

const noteListSchema = z.union([estatNoteSchema, z.array(estatNoteSchema)]).transform((value) =>
  Array.isArray(value) ? value : [value]
);

const valueListSchema = z.union([estatValueSchema, z.array(estatValueSchema)]).transform((value) =>
  Array.isArray(value) ? value : [value]
);

export const getStatsDataResponseSchema = z.object({
  GET_STATS_DATA: z.object({
    RESULT: estatResultSchema,
    PARAMETER: z.record(z.unknown()).optional(),
    STATISTICAL_DATA: z.object({
      RESULT_INF: estatResultInfoSchema.optional(),
      TABLE_INF: estatTableInfoSchema.optional(),
      CLASS_INF: estatClassInfSchema.optional(),
      DATA_INF: z.object({
        NOTE: noteListSchema.optional(),
        VALUE: valueListSchema.optional()
      }).optional()
    }).optional()
  })
});

export type GetStatsDataResponse = z.infer<typeof getStatsDataResponseSchema>;
