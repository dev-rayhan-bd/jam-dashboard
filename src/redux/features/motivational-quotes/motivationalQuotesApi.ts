import { baseApi } from "@/redux/api/baseApi";

export type TMotivationalQuote = {
  _id?: string;
  day: number;
  text: string;
};

export const motivationalQuotesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllQuotes: builder.query<{ success: boolean; data: { result: TMotivationalQuote[] } }, void>({
      query: () => ({
        url: "/motivational-quotes",
        method: "GET",
        params: { limit: 100, sort: "day" },
      }),
      providesTags: ["stats"],
    }),
    bulkUpsertQuotes: builder.mutation<{ success: boolean; message: string; data: any }, Partial<TMotivationalQuote>[]>({
      query: (data) => ({
        url: "/motivational-quotes/bulk",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["stats"],
    }),
    deleteQuote: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/motivational-quotes/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["stats"],
    }),
  }),
});

export const { useGetAllQuotesQuery, useBulkUpsertQuotesMutation, useDeleteQuoteMutation } = motivationalQuotesApi;
