import { z } from "zod";

export const normalizedRecordSchema = z.object({
  sourceProvider: z.literal("estat"),
  statsDataId: z.string().min(1),
  tableName: z.string().min(1),
  retrievedAt: z.string().min(1),
  requestConditions: z.record(z.unknown()),
  year: z.string().min(1).optional(),
  regionCode: z.string().min(1).optional(),
  regionName: z.string().min(1).optional(),
  value: z.union([z.string(), z.number(), z.null()]).optional(),
  unit: z.union([z.string(), z.null()]).optional(),
  missing: z.boolean(),
  warnings: z.array(z.string()),
  status: z.enum(["complete", "partial", "missing"])
});

export const fetchResultSchema = z.object({
  status: z.enum(["complete", "partial", "failed"]),
  warnings: z.array(z.string()),
  missingInfo: z.array(z.string()),
  plan: z.unknown(),
  records: z.array(normalizedRecordSchema),
  raw: z.unknown().optional()
});

export type FetchResultInput = z.infer<typeof fetchResultSchema>;
