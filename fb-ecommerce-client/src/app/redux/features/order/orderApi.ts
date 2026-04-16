import { baseApi } from "../../api/baseApi";

export interface OrderItem { id: string; productName: string; price: number; quantity: number; subtotal: number; product: { slug: string; images: string[] } }
export interface Order {
  id: string; orderCode: string; customerName: string; phone: string; whatsapp?: string;
  address: string; city: string; isInsideCity: boolean;
  deliveryCharge: number; subtotal: number; total: number;
  paymentMethod: string; transactionId?: string; status: string; note?: string;
  createdAt: string; items: OrderItem[];
}

export interface PlaceOrderPayload {
  customerName: string; phone: string; whatsapp?: string;
  address: string; city: string; isInsideCity: boolean;
  paymentMethod: "BKASH" | "NAGAD" | "BANK" | "COD";
  transactionId?: string; note?: string;
  items: { productId: string; quantity: number }[];
}

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    placeOrder: builder.mutation<{ data: { order: Order; paymentInstructions: object } }, PlaceOrderPayload>({
      query: (body) => ({ url: "/orders", method: "POST", body }),
      invalidatesTags: ["Order"],
    }),
    trackOrder: builder.query<{ data: Order[] }, { orderId?: string; phone?: string }>({
      query: (params) => ({ url: "/orders/track", params }),
    }),
    getMyOrders: builder.query<{ data: Order[]; meta: object }, { page?: number; limit?: number }>({
      query: (params) => ({ url: "/orders/my-orders", params }),
      providesTags: ["Order"],
    }),
    // Admin
    getAllOrders: builder.query<{ data: Order[]; meta: { page: number; limit: number; total: number } }, { page?: number; limit?: number; status?: string; search?: string }>({
      query: (params) => ({ url: "/orders", params }),
      providesTags: ["Order"],
    }),
    getOrderById: builder.query<{ data: Order }, string>({
      query: (id) => `/orders/${id}`,
      providesTags: ["Order"],
    }),
    updateOrderStatus: builder.mutation<void, { id: string; status: string }>({
      query: ({ id, status }) => ({ url: `/orders/${id}/status`, method: "PATCH", body: { status } }),
      invalidatesTags: ["Order"],
    }),
  }),
});

export const {
  usePlaceOrderMutation, useTrackOrderQuery, useGetMyOrdersQuery,
  useGetAllOrdersQuery, useGetOrderByIdQuery, useUpdateOrderStatusMutation,
} = orderApi;
