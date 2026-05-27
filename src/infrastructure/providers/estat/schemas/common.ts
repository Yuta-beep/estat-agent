import { z } from "zod";

const stringish = z.union([z.string(), z.number()]).transform(String);

const stringOrArray = <T extends z.ZodTypeAny>(schema: T) =>
  z.union([schema, z.array(schema)]).transform((value) => Array.isArray(value) ? value : [value]);

export const estatResultSchema = z.object({
  STATUS: stringish,
  ERROR_MSG: z.string(),
  DATE: z.string()
});

export const estatTableInfoSchema = z.object({
  "@id": stringish.optional(),
  STAT_NAME: z.union([
    z.string(),
    z.object({
      $: stringish.optional(),
      "@code": stringish.optional()
    })
  ]).optional(),
  GOV_ORG: z.union([
    z.string(),
    z.object({
      $: stringish.optional(),
      "@code": stringish.optional()
    })
  ]).optional(),
  STATISTICS_NAME: stringish.optional(),
  TITLE: z.union([
    z.string(),
    z.object({
      $: stringish.optional(),
      "@no": stringish.optional()
    })
  ]).optional(),
  CYCLE: stringish.optional(),
  SURVEY_DATE: stringish.optional(),
  OPEN_DATE: stringish.optional(),
  SMALL_AREA: stringish.optional(),
  MAIN_CATEGORY: z.unknown().optional(),
  SUB_CATEGORY: z.unknown().optional(),
  OVERALL_TOTAL_NUMBER: stringish.optional(),
  UPDATED_DATE: stringish.optional(),
  STATISTICS_NAME_SPEC: z.unknown().optional(),
  TITLE_SPEC: z.unknown().optional()
});

export const estatClassSchema = z.object({
  "@code": stringish,
  "@name": stringish,
  "@level": stringish.optional(),
  "@unit": stringish.optional(),
  "@parentCode": stringish.optional(),
  "@addInf": stringish.optional()
});

export const estatClassObjectSchema = z.object({
  "@id": stringish,
  "@name": stringish,
  "@description": stringish.optional(),
  CLASS: stringOrArray(estatClassSchema)
});

export const estatClassInfSchema = z.object({
  CLASS_OBJ: stringOrArray(estatClassObjectSchema)
});

export const estatResultInfoSchema = z.object({
  TOTAL_NUMBER: stringish.optional(),
  FROM_NUMBER: stringish.optional(),
  TO_NUMBER: stringish.optional(),
  NEXT_KEY: stringish.optional()
});

export const estatValueSchema = z.object({
  $: stringish.optional(),
  "@tab": stringish.optional(),
  "@time": stringish.optional(),
  "@area": stringish.optional(),
  "@unit": stringish.optional()
}).catchall(stringish.optional());

export const estatNoteSchema = z.object({
  $: stringish.optional(),
  "@char": stringish.optional()
});
