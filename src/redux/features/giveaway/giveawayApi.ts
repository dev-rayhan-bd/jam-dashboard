import { baseApi } from "@/redux/api/baseApi";

export const giveawayApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllGiveaways: builder.query<{ data: { result: Array<{ _id: string; weekNumber: number; title: string; prizeDescription: string; valueInNzd: number; startDate: string; endDate: string; image?: string; winner?: any; grandPrizeName?: string }> } }, { isMajorGiveaway?: boolean }>({
      query: ({ isMajorGiveaway } = {}) => ({
        url: "/giveaways/all",
        params: { isMajorGiveaway },
      }),
      providesTags: ["prize"],
    }),
    createGiveaway: builder.mutation<{ message: string; data: any }, FormData>({
      query: (body) => ({
        url: "/giveaways/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["prize"],
    }),
    updateGiveaway: builder.mutation<{ message: string; data: any }, { id: string; body: FormData }>({
      query: ({ id, body }) => ({
        url: `/giveaways/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["prize"],
    }),
    deleteGiveaway: builder.mutation<{ message: string; data: any }, string>({
      query: (id) => ({
        url: `/giveaways/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["prize"],
    }),
    setWinner: builder.mutation<{ message: string; data: any }, { id: string; winnerId: string }>({
      query: ({ id, winnerId }) => ({
        url: `/giveaways/${id}/set-winner`,
        method: "PATCH",
        body: { winnerId },
      }),
      invalidatesTags: ["prize"],
    }),
  }),
  overrideExisting: false,
});

export const { useGetAllGiveawaysQuery, useCreateGiveawayMutation, useUpdateGiveawayMutation, useDeleteGiveawayMutation, useSetWinnerMutation } = giveawayApi;
