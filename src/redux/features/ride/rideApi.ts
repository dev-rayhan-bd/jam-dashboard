import { baseApi } from "@/redux/api/baseApi";

export interface TRideUser {
  _id: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  memberNumber?: string;
  image?: string;
  email?: string;
}

export interface TRide {
  _id: string;
  user: TRideUser;
  bikeModel: string;
  images?: string[];
  image?: string;
  description?: string;
  flameCount: number;
  averageRating: number;
  isBikeOfWeek?: boolean;
  isBikeOfTheWeek?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TLeaderboardEntry {
  _id: string;
  user: TRideUser;
  bikeModel: string;
  images?: string[];
  image?: string;
  description?: string;
  flameCount: number;
  averageRating: number;
  isBikeOfWeek?: boolean;
  isBikeOfTheWeek?: boolean;
  rank?: number;
  updatedAt?: string;
}

export interface TMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface TRidesResponse {
  success: boolean;
  message?: string;
  data: {
    result: TRide[];
    meta: TMeta;
  };
}

export interface TLeaderboardResponse {
  success: boolean;
  message?: string;
  data: TLeaderboardEntry[];
}

export const rideApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllRides: builder.query<
      TRidesResponse,
      { page?: number; limit?: number; startDate?: string; endDate?: string }
    >({
      query: (params) => ({
        url: "/rides",
        method: "GET",
        params,
      }),
      providesTags: ["ride"],
    }),

    getLeaderboards: builder.query<
      TLeaderboardResponse,
      { startDate?: string; endDate?: string } | void
    >({
      query: (params) => ({
        url: "/rides/leaderboard",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: ["ride"],
    }),

    setBikeOfTheWeek: builder.mutation<any, string>({
      query: (id) => ({
        url: `/rides/${id}/set-winner`,
        method: "PATCH",
      }),
      invalidatesTags: ["ride"],
    }),
  }),
});

export const {
  useGetAllRidesQuery,
  useGetLeaderboardsQuery,
  useSetBikeOfTheWeekMutation,
} = rideApi;
