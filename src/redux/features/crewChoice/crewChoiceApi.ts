import { baseApi } from "@/redux/api/baseApi";

export const crewChoiceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getActivePolls: builder.query<{ data?: any }, void>({
      query: () => ({
        url: "/crew-choices",
      }),
      providesTags: ["crew-choice"],
    }),
    getPastPolls: builder.query<{ data?: { result?: any; meta?: { totalPage?: number } } }, { page: number; limit: number }>({
      query: ({ page, limit }) => ({
        url: "/crew-choices/past-results",
        params: { page, limit },
      }),
      providesTags: ["crew-choice"],
    }),
    createPoll: builder.mutation<
      { message: string; data: any },
      {
        title: string;
        description: string;
        category: "giveaway" | "product_drop" | "meetup_location";
        iconStyle: "flame" | "drop";
        endDate: string;
        options: Array<{ label: string }>;
      }
    >({
      query: (body) => ({
        url: "/crew-choices/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["crew-choice"],
    }),
  }),
  overrideExisting: false,
});

export const { useGetActivePollsQuery, useGetPastPollsQuery, useCreatePollMutation } = crewChoiceApi;
