import { baseApi } from "@/redux/api/baseApi";

/* ═══════════════════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════════════════ */

export interface ShopifyProduct {
  id: number;
  title: string;
  handle: string;
  description: string;
  vendor: string;
  category: string;
  tags: string[];
  status: "active" | "archived" | "draft";
  image: string;
  price: string;
  currency: string;
  compareAtPrice: string | null;
  discountPercentage: number | null;
  isOnSale: boolean;
  inventory: number;
  stockStatus: string;
  publishedAt: string;
  shopifyUrl: string;
  isSelected: boolean;
}

export interface ShopifyCuration {
  _id: string;
  product: ShopifyProduct;
  addedAt: string;
  displayOrder: number;
  isActive: boolean;
}

/* ─── Cursor Meta ───────────────────────────────────────────── */
export interface CursorMeta {
  next_page_info?: string | null;
  prev_page_info?: string | null;
  count?: number;
  totalPageProducts?: number;
  totalFeatured?: number;
  pageFeatured?: number;
  pageNotFeatured?: number;
  featuredCount?: number;
  notFeaturedCount?: number;
  stats?: {
    totalPageProducts?: number;
    totalFeatured?: number;
    pageFeatured?: number;
    pageNotFeatured?: number;
  };
}

/* ─── Fetch Products ────────────────────────────────────────── */
export interface GetProductsParams {
  page_info?: string;
  page?: number;
  limit?: number;
  filter?: "all" | "featured" | "not_featured" | string;
  featured?: boolean | string;
  isFeatured?: boolean | string;
  vendor?: string;
  brand?: string;
  category?: string;
  product_type?: string;
  search?: string;
  searchTerm?: string;
}

export interface ShopifyProductsResponse {
  success: boolean;
  message?: string;
  data: {
    result: ShopifyProduct[];
    meta: CursorMeta;
  };
}

/* ─── Fetch Curations ───────────────────────────────────────── */
export interface GetCurationsParams {
  limit?: number;
}

export interface ShopifyCurationsResponse {
  success: boolean;
  message?: string;
  data: {
    result: ShopifyCuration[];
    meta: { count: number };
  };
}

/* ─── Toggle Single Product ─────────────────────────────────── */
export interface ToggleSelectionResponse {
  success: boolean;
  message: string;
  data: {
    productId: string;
    isCurated: boolean;
  };
}

/* ─── Bulk Select / Overwrite ───────────────────────────────── */
export interface BulkSelectPayload {
  productIds: number[];
}

export interface BulkSelectResponse {
  success: boolean;
  message: string;
  data: {
    curatedCount: number;
  };
}

/* ─── Reorder ───────────────────────────────────────────────── */
export interface ReorderPayload {
  curations: { _id: string; displayOrder: number }[];
}

export interface ReorderResponse {
  success: boolean;
  message: string;
}

/* ═══════════════════════════════════════════════════════════════
   API SLICE
   ═══════════════════════════════════════════════════════════════ */

export const shopifyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* ── Fetch All Products (cursor-based) ─────────────── */
    getShopifyProducts: builder.query<ShopifyProductsResponse, GetProductsParams>({
      query: (params) => ({
        url: "/shopify/all-products",
        method: "GET",
        params,
      }),
      providesTags: ["shopify"],
    }),

    /* ── Fetch Currently Curated Items ────────────────── */
    getShopifyCurations: builder.query<ShopifyCurationsResponse, GetCurationsParams>({
      query: (params) => ({
        url: "/shopify/curation",
        method: "GET",
        params,
      }),
      providesTags: ["shopify"],
    }),

    /* ── Toggle Single Product Curation ──────────────── */
    toggleProductSelection: builder.mutation<ToggleSelectionResponse, { productId: number }>({
      query: ({ productId }) => ({
        url: "/shopify/toggle-selection",
        method: "POST",
        body: { productId },
      }),
      invalidatesTags: ["shopify"],
    }),

    /* ── Bulk Select / Overwrite Curations ───────────── */
    bulkSelectProducts: builder.mutation<BulkSelectResponse, BulkSelectPayload>({
      query: (body) => ({
        url: "/shopify/select-products",
        method: "POST",
        body,
      }),
      invalidatesTags: ["shopify"],
    }),

    /* ── Reorder Curated List ─────────────────────────── */
    reorderCuration: builder.mutation<ReorderResponse, ReorderPayload>({
      query: (body) => ({
        url: "/shopify/curation/reorder",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["shopify"],
    }),
  }),
});

export const {
  useGetShopifyProductsQuery,
  useGetShopifyCurationsQuery,
  useToggleProductSelectionMutation,
  useBulkSelectProductsMutation,
  useReorderCurationMutation,
} = shopifyApi;
