import { z } from "zod";
import {
  estatClassInfSchema,
  estatResultSchema,
  estatTableInfoSchema
} from "./common.js";

export const getMetaInfoResponseSchema = z.object({
  GET_META_INFO: z.object({
    RESULT: estatResultSchema,
    METADATA_INF: z.object({
      TABLE_INF: estatTableInfoSchema.optional(),
      CLASS_INF: estatClassInfSchema.optional()
    }).optional()
  })
});

export type GetMetaInfoResponse = z.infer<typeof getMetaInfoResponseSchema>;
