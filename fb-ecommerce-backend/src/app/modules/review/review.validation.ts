import { z } from "zod";

const create = z.object({
  body: z.object({
    productId: z.string().uuid("Invalid product ID"),
    name: z.string({ required_error: "Name is required" }).min(2),
    rating: z.number().int().min(1).max(5, "Rating must be between 1 and 5"),
    comment: z.string().optional(),
  }),
});

const update = z.object({
  body: z.object({
    isVisible: z.boolean({ required_error: "isVisible is required" }),
  }),
});

export const ReviewValidation = { create, update };
