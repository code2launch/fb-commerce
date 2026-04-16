import { UserRole } from "@prisma/client";

export type JwtPayload = {
  id: string;
  phone: string;
  role: UserRole;
};

export type AuthUser = JwtPayload;
