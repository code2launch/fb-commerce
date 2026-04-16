import { baseApi } from "../../api/baseApi";

export interface Product {
  id: string; name: string; slug: string; description?: string;
  price: number; discountPrice?: number; images: string[];
  stock: number; isOutOfStock: boolean; isFeatured: boolean;
  categoryId: string;
  category: { id: string; name: string; slug: string };
  related?: Product[];
  _count?: { reviews: number };
}

export interface ProductsResponse {
  success: boolean; message: string;
  meta: { page: number; limit: number; total: number };
  data: Product[];
}

export interface ProductFilters {
  search?: string; categoryId?: string; minPrice?: number;
  maxPrice?: number; inStock?: string; isFeatured?: string;
  page?: number; limit?: number; sortBy?: string; sortOrder?: string;
}

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<ProductsResponse, ProductFilters>({
      query: (params) => ({ url: "/products", params }),
      providesTags: ["Product"],
    }),
    getFeaturedProducts: builder.query<{ data: Product[] }, void>({
      query: () => "/products/featured",
      providesTags: ["Product"],
    }),
    getProductBySlug: builder.query<{ data: Product }, string>({
      query: (slug) => `/products/${slug}`,
      providesTags: ["Product"],
    }),

    // Admin
    createProduct: builder.mutation<{ data: Product }, FormData>({
      query: (body) => ({ url: "/products", method: "POST", body }),
      invalidatesTags: ["Product"],
    }),
    updateProduct: builder.mutation<{ data: Product }, { id: string; body: FormData }>({
      query: ({ id, body }) => ({ url: `/products/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Product"],
    }),
    deleteProduct: builder.mutation<void, string>({
      query: (id) => ({ url: `/products/${id}`, method: "DELETE" }),
      invalidatesTags: ["Product"],
    }),
    updateStock: builder.mutation<void, { id: string; stock: number }>({
      query: ({ id, stock }) => ({ url: `/products/${id}/stock`, method: "PATCH", body: { stock } }),
      invalidatesTags: ["Product"],
    }),
  }),
});

export const {
  useGetProductsQuery, useGetFeaturedProductsQuery, useGetProductBySlugQuery,
  useCreateProductMutation, useUpdateProductMutation, useDeleteProductMutation, useUpdateStockMutation,
} = productApi;
