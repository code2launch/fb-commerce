import { baseApi } from "../../api/baseApi";

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardStats: builder.query<{ data: {
      summary: { totalOrders: number; ordersThisMonth: number; ordersGrowth: number; totalRevenue: number; revenueThisMonth: number; revenueGrowth: number; totalProducts: number; outOfStockCount: number; totalCustomers: number };
      ordersByStatus: { status: string; count: number }[];
      recentOrders: object[];
      lowStockProducts: { id: string; name: string; stock: number; images: string[] }[];
      topProducts: { productName: string; totalQty: number; totalRevenue: number }[];
      monthlyTrend: { month: string; orders: number; revenue: number }[];
    } }, void>({
      query: () => "/dashboard/stats",
      providesTags: ["Dashboard"],
    }),
  }),
});

export const { useGetDashboardStatsQuery } = dashboardApi;
