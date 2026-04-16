import { z } from "zod";

const orderItemSchema = z.object({
  productId: z.string().uuid("Invalid product ID"),
  quantity: z.number().int().positive("Quantity must be at least 1"),
});

const placeOrder = z.object({
  body: z.object({
    customerName: z.string({ required_error: "Name is required" }).min(2),
    phone: z
      .string({ required_error: "Phone is required" })
      .regex(/^01[3-9]\d{8}$/, "Invalid Bangladeshi phone number"),
    whatsapp: z.string().optional(),
    address: z.string({ required_error: "Address is required" }).min(5),
    city: z.string({ required_error: "City is required" }),
    isInsideCity: z.boolean().default(true),
    paymentMethod: z.enum(["BKASH", "NAGAD", "BANK", "COD"], {
      required_error: "Payment method is required",
    }),
    transactionId: z.string().optional(),
    note: z.string().optional(),
    items: z
      .array(orderItemSchema, { required_error: "Items are required" })
      .min(1, "At least one item is required"),
  }),
});

const updateStatus = z.object({
  body: z.object({
    status: z.enum(["PROCESSED", "HANDED_OVER", "DELIVERED", "CANCELLED"], {
      required_error: "Status is required",
    }),
  }),
});

const trackOrder = z.object({
  query: z.object({
    orderId: z.string().optional(),
    phone: z.string().optional(),
  }).refine((d) => d.orderId || d.phone, {
    message: "Provide either orderId or phone to track order.",
  }),
});

export const OrderValidation = { placeOrder, updateStatus, trackOrder };
