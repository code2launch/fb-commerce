import { z } from "zod";

const register = z.object({
  body: z.object({
    name: z.string({ required_error: "Name is required" }).min(2),
    phone: z
      .string({ required_error: "Phone is required" })
      .regex(/^01[3-9]\d{8}$/, "Invalid Bangladeshi phone number"),
    whatsapp: z.string().optional(),
    email: z.string().email("Invalid email").optional(),
    password: z
      .string({ required_error: "Password is required" })
      .min(6, "Password must be at least 6 characters"),
  }),
});

const login = z.object({
  body: z.object({
    phone: z.string({ required_error: "Phone is required" }),
    password: z.string({ required_error: "Password is required" }),
  }),
});

const refreshToken = z.object({
  body: z.object({
    refreshToken: z.string({ required_error: "Refresh token is required" }),
  }),
});

export const AuthValidation = { register, login, refreshToken };
