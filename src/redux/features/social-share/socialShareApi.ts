import { baseApi } from "@/redux/api/baseApi";

export interface SocialShareUser {
  _id: string;
  firstName: string;
  lastName: string;
  memberNumber: string;
  image: string;
}

export interface SocialShareSubmission {
  _id: string;
  user: SocialShareUser;
  platform: "tiktok" | "facebook" | "instagram";
  proofImage: string;
  postLink: string;
  status: "pending" | "approved" | "rejected";
  pointsToAward: number;
  createdAt: string;
  updatedAt: string;
}

export interface SocialShareMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface SocialShareResponse {
  success: boolean;
  message: string;
  statusCode: number;
  data: {
    meta: SocialShareMeta;
    result: SocialShareSubmission[];
  };
}

export const socialShareApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSocialShareSubmissions: builder.query<
      SocialShareResponse,
      { page?: number; limit?: number; status?: string }
    >({
      query: ({ page, limit, status }) => ({
        url: "/shred-points/admin/pending-proofs",
        params: { page, limit, status },
      }),
      providesTags: ["social-share"],
    }),

    reviewSocialShare: builder.mutation<
      { message: string },
      { id: string; status: "approved" | "rejected" }
    >({
      query: ({ id, status }) => ({
        url: `/shred-points/admin/review-proof/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["social-share"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetSocialShareSubmissionsQuery,
  useReviewSocialShareMutation,
} = socialShareApi;
