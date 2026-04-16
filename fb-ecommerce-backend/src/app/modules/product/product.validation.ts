import { z } from "zod";

const create = z.object({
  body: z.object({
    name: z.string({ required_error: "Product name is required" }).min(2),
    description: z.string().optional(),
    price: z.coerce.number({ required_error: "Price is required" }).positive(),
    discountPrice: z.coerce.number().positive().optional(),
    stock: z.coerce.number().int().min(0).default(0),
    categoryId: z.string({ required_error: "Category is required" }).uuid(),
    isFeatured: z.coerce.boolean().optional(),
    relatedProducts: z.array(z.string().uuid()).optional(),
  }),
});

const update = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    description: z.string().optional(),
    price: z.coerce.number().positive().optional(),
    discountPrice: z.coerce.number().positive().nullable().optional(),
    stock: z.coerce.number().int().min(0).optional(),
    categoryId: z.string().uuid().optional(),
    isFeatured: z.coerce.boolean().optional(),
    isOutOfStock: z.coerce.boolean().optional(),
    relatedProducts: z.array(z.string().uuid()).optional(),
  }),
});

const queryFilter = z.object({
  query: z.object({
    search: z.string().optional(),
    categoryId: z.string().optional(),
    minPrice: z.coerce.number().optional(),
    maxPrice: z.coerce.number().optional(),
    inStock: z.string().optional(),
    isFeatured: z.string().optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
    sortBy: z.string().optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
  }),
});

export const ProductValidation = { create, update, queryFilter };
