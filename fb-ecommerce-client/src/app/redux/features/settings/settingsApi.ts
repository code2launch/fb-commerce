import { baseApi } from "../../api/baseApi";

export interface SiteSettings {
  id: string; deliveryInside: number; deliveryOutside: number;
  bkashNumber?: string; nagadNumber?: string; bankDetails?: string;
  heroTitle?: string; heroSubtitle?: string; heroBannerUrl?: string;
}

export const settingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSettings: builder.query<{ data: SiteSettings }, void>({
      query: () => "/settings",
      providesTags: ["Settings"],
    }),
    updateSettings: builder.mutation<{ data: SiteSettings }, FormData>({
      query: (body) => ({ url: "/settings", method: "PATCH", body }),
      invalidatesTags: ["Settings"],
    }),
  }),
});

export const { useGetSettingsQuery, useUpdateSettingsMutation } = settingsApi;
