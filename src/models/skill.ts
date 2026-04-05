import { z } from "zod";

export const skillSectionsSchema = z
  .object({
    purpose: z.string().optional(),
    coreRules: z.string().optional(),
    codingPreferences: z.string().optional(),
    antiPatterns: z.string().optional(),
    validationChecklist: z.string().optional(),
    outputStyle: z.string().optional(),
    escalationRules: z.string().optional(),
  })
  .strict();

export type SkillSections = z.infer<typeof skillSectionsSchema>;

export const loadedSkillSchema = z
  .object({
    path: z.string(),
    raw: z.string(),
    sections: skillSectionsSchema,
  })
  .strict();

export type LoadedSkill = z.infer<typeof loadedSkillSchema>;
