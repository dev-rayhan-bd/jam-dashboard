import { baseApi } from "@/redux/api/baseApi";

export type BrandPayload = {
  title: string;
  subTitle: string;
  description: string;
  discountCode: string;
  link: string;
  endDate: string;
};

export const brandApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllBrands: builder.query<{
      data?: {
        result?: Array<{
          _id: string;
          title: string;
          subTitle?: string;
          description?: string;
          discountCode?: string;
          link?: string;
          endDate?: string;
          image?: string;
        }>;
        meta?: { totalPage?: number };
      };
    },
    { page: number; limit: number }>(
      {
        query: ({ page, limit }) => ({
          url: "/un4seen-world",
          params: { page, limit },
        }),
        providesTags: ["brand"],
      }
    ),
    createBrand: builder.mutation<{ message: string; data: any }, FormData>({
      query: (body) => ({
        url: "/un4seen-world/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["brand"],
    }),
    updateBrand: builder.mutation<{ message: string; data: any }, { id: string; body: FormData }>({
      query: ({ id, body }) => ({
        url: `/un4seen-world/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["brand"],
    }),
    deleteBrand: builder.mutation<{ message: string; data: any }, string>({
      query: (id) => ({
        url: `/un4seen-world/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["brand"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAllBrandsQuery,
  useCreateBrandMutation,
  useUpdateBrandMutation,
  useDeleteBrandMutation,
} = brandApi;
