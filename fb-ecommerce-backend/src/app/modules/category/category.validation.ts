import { z } from "zod";

const create = z.object({
  body: z.object({
    name: z.string({ required_error: "Category name is required" }).min(2),
    description: z.string().optional(),
  }),
});

const update = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    description: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const CategoryValidation = { create, update };
