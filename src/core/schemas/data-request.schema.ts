import { z } from "zod";

export const dataRequestDimensionSchema = z.object({
  axisName: z.string().min(1),
  axisValue: z.string().min(1).optional(),
  axisCode: z.string().min(1).optional()
});

export const dataRequestSchema = z.object({
  provider: z.literal("estat").optional(),
  indicator: z.string().min(1),
  statsDataId: z.string().min(1).optional(),
  geography: z.object({
    level: z.enum(["national", "prefecture", "municipality", "unknown"]).optional(),
    names: z.array(z.string().min(1)).min(1).optional(),
    codes: z.array(z.string().min(1)).min(1).optional()
  }).optional(),
  time: z.object({
    mode: z.enum(["year", "fiscalYear", "range", "latest", "unknown"]).optional(),
    from: z.string().min(1).optional(),
    to: z.string().min(1).optional(),
    values: z.array(z.string().min(1)).min(1).optional()
  }).optional(),
  dimensions: z.array(dataRequestDimensionSchema).optional(),
  format: z.enum(["json", "csv"]),
  strict: z.boolean().optional(),
  includeMetadata: z.boolean().optional()
});

export type DataRequestInput = z.infer<typeof dataRequestSchema>;
