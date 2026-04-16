export const PAGINATION_FIELDS = ["page", "limit", "sortBy", "sortOrder"];

export const USER_ROLES = {
  ADMIN: "ADMIN",
  CUSTOMER: "CUSTOMER",
} as const;

export const ORDER_STATUS = {
  PROCESSED: "PROCESSED",
  HANDED_OVER: "HANDED_OVER",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
} as const;

export const PAYMENT_METHODS = {
  BKASH: "BKASH",
  NAGAD: "NAGAD",
  BANK: "BANK",
  COD: "COD",
} as const;
