import { baseApi } from "@/redux/api/baseApi";

export interface TCompetition {
  _id: string;
  title: string;
  description: string;
  image: string;
  grandPrize: string;
  rules: string[];
  startDate: string;
  endDate: string;
  entryEndDate: string;
  status: 'upcoming' | 'active' | 'ended';
}

export interface TEntry {
  _id: string;
  designName: string;
  image: string;
  heartCount: number;
  user: {
    _id: string;
    fullName: string;
    firstName?: string;
    lastName?: string;
    image?: string;
    memberNumber?: string;
  };
  isWinner: boolean;
}

export const competitionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRunningCompetition: builder.query<{ success: boolean; data: TCompetition }, void>({
      query: () => ({ url: "/competitions/running" }),
      providesTags: ["competition"],
    }),
    getAllCompetitions: builder.query<any, { status?: string; page?: number; limit?: number }>({
      query: (params) => ({
        url: "/competitions/all",
        params,
      }),
      providesTags: ["competition"],
    }),
    getLeaderboard: builder.query<{ success: boolean; data: TEntry[] }, string>({
      query: (id) => ({ url: `/competitions/leaderboard/${id}` }),
      providesTags: ["competition"],
    }),
    getCompetitionById: builder.query<{ success: boolean; data: TCompetition }, string>({
      query: (id) => ({ url: `/competitions/${id}` }),
      providesTags: ["competition"],
    }),
    createCompetition: builder.mutation<any, FormData>({
      query: (data) => ({
        url: "/competitions/create",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["competition"],
    }),
    updateCompetition: builder.mutation<any, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/competitions/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["competition"],
    }),
    deleteCompetition: builder.mutation<any, string>({
      query: (id) => ({ url: `/competitions/${id}`, method: "DELETE" }),
      invalidatesTags: ["competition"],
    }),
    declareWinner: builder.mutation<any, string>({
      query: (entryId) => ({
        url: `/competitions/entry/${entryId}/make-winner`,
        method: "PATCH",
      }),
      invalidatesTags: ["competition"],
    }),
  }),
});

export const {
  useGetRunningCompetitionQuery,
  useGetAllCompetitionsQuery,
  useGetLeaderboardQuery,
  useGetCompetitionByIdQuery,
  useCreateCompetitionMutation,
  useUpdateCompetitionMutation,
  useDeleteCompetitionMutation,
  useDeclareWinnerMutation,
} = competitionApi;