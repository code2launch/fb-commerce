// auth.types.ts
export interface AuthUser {
  id: string;
  phone: string;
  role: "ADMIN" | "CUSTOMER";
  name?: string;
}
export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
}
