import { baseApi } from "@/redux/api/baseApi";

export interface TStatCard {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  premiumUsers: number;
}

export interface TChartPoint {
  month: string;
  value: number;
  [key: string]: string | number;
}

export interface TDashboardCharts {
  monthlyUserGrowth: TChartPoint[]; 
  premiumUsersOverview: TChartPoint[]; 
}

export interface TDashboardStatsResponse {
  success: boolean;
  message?: string;
  data: {
     topStats: TStatCard;
    charts: TDashboardCharts;
  };
}

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardStats: builder.query<TDashboardStatsResponse, { year: string }>({
      query: ({ year }) => ({
        url: "/admin/dashboard-stats",
        method: "GET",
        params: { year },
      }),
      providesTags: ["stats"],
    }),
     uploadPopupVideo: builder.mutation<any, FormData>({
      query: (data) => ({
        url: "/admin/upload-popup-video",
        method: "POST",
        body: data, 
      }),

      invalidatesTags: ["stats" as any], 
    }),
  }),
});

export const { useGetDashboardStatsQuery,useUploadPopupVideoMutation } = adminApi;
