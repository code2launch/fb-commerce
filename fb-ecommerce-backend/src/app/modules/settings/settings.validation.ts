import { z } from "zod";

const update = z.object({
  body: z.object({
    deliveryInside: z.coerce.number().positive().optional(),
    deliveryOutside: z.coerce.number().positive().optional(),
    bkashNumber: z.string().optional(),
    nagadNumber: z.string().optional(),
    bankDetails: z.string().optional(),
    heroTitle: z.string().optional(),
    heroSubtitle: z.string().optional(),
  }),
});

export const SettingsValidation = { update };
