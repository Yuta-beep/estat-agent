import { z } from "zod";
import { estatResultSchema, estatTableInfoSchema } from "./common.js";

const tableInfoListSchema = z.union([estatTableInfoSchema, z.array(estatTableInfoSchema)]).transform((value) =>
  Array.isArray(value) ? value : [value]
);

export const getStatsListResponseSchema = z.object({
  GET_STATS_LIST: z.object({
    RESULT: estatResultSchema,
    DATALIST_INF: z.object({
      TABLE_INF: tableInfoListSchema.optional()
    }).optional()
  })
});

export type GetStatsListResponse = z.infer<typeof getStatsListResponseSchema>;
