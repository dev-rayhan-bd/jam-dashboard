import { baseApi } from "@/redux/api/baseApi";

export type ReportItem = {
  _id: string;
  type: string;
  status: string;
  reporter: { _id?: string; name: string; email?: string };
  reportedUser: { _id?: string; name: string; email?: string };
  violationContent?: string;
  file?: string;
  reporterComment?: string;
  reason?: string;
  createdAt?: string;
  // legacy optional fields (not used by API)
  date?: string;
  time?: string;
};

export const reportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReports: builder.query<
      { data?: { result?: ReportItem[]; meta?: { totalPage?: number } } },
      { page?: number; limit?: number; search?: string }
    >({
      query: ({ page = 1, limit = 10, search = "" }) => ({
        url: "/channels/admin/reports",
        params: { page, limit, search },
      }),
      providesTags: ["report"],
    }),
    resolveReport: builder.mutation<{ message?: string; data?: any }, string>({
      query: (id) => ({
        url: `/channels/admin/reports/${id}/resolve`,
        method: "PATCH",
      }),
      invalidatesTags: ["report"],
    }),
    blockUser: builder.mutation<{ message?: string; data?: any }, string>({
      query: (id) => ({
        url: `/user/block/${id}`,
        method: "PATCH",
        body: { durationHours: 24 },
      }),
      invalidatesTags: ["report"],
    }),
  }),
  overrideExisting: false,
});

export const { useGetReportsQuery, useResolveReportMutation, useBlockUserMutation } = reportApi;
