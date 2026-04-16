import { createSlice } from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";
import type { AuthState } from "./auth.types";
import { baseApi } from "../../api/baseApi";

const getToken = (key: string) =>
  typeof window !== "undefined" ? localStorage.getItem(key) : null;

const initialState: AuthState = {
  user: null,
  accessToken: getToken("accessToken"),
  refreshToken: getToken("refreshToken"),
};

// Decode stored token on boot
if (initialState.accessToken) {
  try { initialState.user = jwtDecode(initialState.accessToken); } catch { /**/ }
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { accessToken, refreshToken } = action.payload;
      state.accessToken = accessToken;
      state.refreshToken = refreshToken;
      state.user = jwtDecode(accessToken);
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      baseApi.util.resetApiState();
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
