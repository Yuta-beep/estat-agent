import { z } from "zod";

export const resolvedFilterSchema = z.object({
  axisId: z.string().min(1),
  codes: z.array(z.string().min(1)),
  labels: z.array(z.string().min(1)).optional()
});

export const fetchPlanSchema = z.object({
  provider: z.literal("estat"),
  statsDataId: z.string().min(1),
  tableName: z.string().min(1).optional(),
  filters: z.array(resolvedFilterSchema),
  requestParams: z.record(
    z.union([z.string(), z.array(z.string()), z.number(), z.boolean(), z.undefined()])
  ),
  unresolved: z.array(z.string()),
  warnings: z.array(z.string()),
  includeMetadata: z.boolean()
});

export type FetchPlanInput = z.infer<typeof fetchPlanSchema>;
