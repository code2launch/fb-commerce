import { baseApi } from "../../api/baseApi";
import { setCredentials } from "./authSlice";

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<
      { success: boolean; message: string; data: { accessToken: string; refreshToken: string; user: { id: string; name: string; phone: string; role: string } } },
      { phone: string; password: string }
    >({
      query: (data) => ({ url: "/auth/login", method: "POST", body: data }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials({ accessToken: data.data.accessToken, refreshToken: data.data.refreshToken }));
        } catch { /**/ }
      },
    }),

    register: builder.mutation<
      { success: boolean; message: string },
      { name: string; phone: string; whatsapp?: string; password: string }
    >({
      query: (data) => ({ url: "/auth/register", method: "POST", body: data }),
    }),

    getMe: builder.query<{ success: boolean; data: { id: string; name: string; phone: string; email?: string; role: string } }, void>({
      query: () => "/auth/me",
      providesTags: ["User"],
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useGetMeQuery } = authApi;
