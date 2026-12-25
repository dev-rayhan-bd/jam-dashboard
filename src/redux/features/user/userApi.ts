import { baseApi } from '../../api/baseApi'

export interface UserMember {
  _id: string
  id?: string
  fullName?: string
  firstName?: string
  lastName?: string
  email?: string
  phoneNumber?: string
  phone?: string
  memberNumber?: string
  syndicateNo?: string
  shredPoints?: number | string
  status?: string
  country?: string
  dob?: string
  image?: string
  [key: string]: any
}

export interface GetAllUsersQueryParams {
  searchTerm?: string
  status?: string
  page?: number
  limit?: number
}

export interface GetAllUsersResponse {
  success: boolean
  message: string
  statusCode: number
  data: {
    result: UserMember[]
    meta: {
      totalPage: number
      page: number
      limit: number
      total: number
      [key: string]: any
    }
  }
}

export const userApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getAllUsers: builder.query<GetAllUsersResponse, GetAllUsersQueryParams>({
      query: ({ searchTerm, status, page, limit }) => ({
        url: '/user/all-members',
        params: {
          searchTerm,
          status,
          page,
          limit,
        },
      }),
      providesTags: ['user'],
    }),
    updateUserStatus: builder.mutation<{ message: string }, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/user/manage-status/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['user'],
    }),
    updateUserProfile: builder.mutation<{ message: string; data: UserMember }, Partial<UserMember>>({
      query: (body) => ({
        url: '/user/update-profile',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['user'],
    }),
      changePassword: builder.mutation<any, any>({
      query: (data) => ({
        url: "/auth/reset-password", 
        method: "POST",
        body: data,
      }),
    }),
    // CMS: About Us
    getAbout: builder.query<any, void>({
      query: () => ({ url: "/about/retrive", method: "GET" }),
      providesTags: ["about" as any],
    }),
    updateAbout: builder.mutation<any, { aboutUs: string }>({
      query: (data) => ({ url: "/about/create-or-update", method: "POST", body: data }),
      invalidatesTags: ["about" as any],
    }),
    // Test Rider
    getTestRiders: builder.query<any, void>({
      query: () => ({ url: "/test-rider/admin/all", method: "GET" }),
      providesTags: ["test-rider" as any],
    }),
    reviewRider: builder.mutation<any, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/test-rider/admin/review/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["test-rider" as any],
    }),
    getPrivacy: builder.query<any, void>({
      query: () => ({ url: "/privacy/retrive", method: "GET" }),
      providesTags: ["privacy" as any],
    }),
    updatePrivacy: builder.mutation<any, { privacyPolicy: string }>({
      query: (data) => ({ url: "/privacy/create-or-update", method: "POST", body: data }),
      invalidatesTags: ["privacy" as any],
    }),
    getTerms: builder.query<any, void>({
      query: () => ({ 
        url: "/terms/retrive", 
        method: "GET" 
      }),
      providesTags: ["terms" as any],
    }),
    updateTerms: builder.mutation<any, { termsCondition: string }>({
      query: (data) => ({ 
        url: "/terms/create-or-update", 
        method: "POST", 
        body: data 
      }),
      invalidatesTags: ["terms" as any],
    }),
    // Syndicate Membership Terms
    getSyndicateTerms: builder.query<any, void>({
      query: () => ({ url: "/syndicate-terms/retrive", method: "GET" }),
      providesTags: ["syndicate-terms" as any],
    }),
    updateSyndicateTerms: builder.mutation<any, { syndicateTerms: string }>({
      query: (data) => ({ url: "/syndicate-terms/create-or-update", method: "POST", body: data }),
      invalidatesTags: ["syndicate-terms" as any],
    }),
    // Giveaway Terms & Eligibility
    getGiveawayTerms: builder.query<any, void>({
      query: () => ({ url: "/giveaway-terms/retrive", method: "GET" }),
      providesTags: ["giveaway-terms" as any],
    }),
    updateGiveawayTerms: builder.mutation<any, { giveawayTerms: string }>({
      query: (data) => ({ url: "/giveaway-terms/create-or-update", method: "POST", body: data }),
      invalidatesTags: ["giveaway-terms" as any],
    }),
  }),
  overrideExisting: false,
})

export const {
  useGetAllUsersQuery,
  useUpdateUserStatusMutation,
  useUpdateUserProfileMutation,
  useChangePasswordMutation,
  useGetAboutQuery,
  useUpdateAboutMutation,
  useGetTestRidersQuery,
  useReviewRiderMutation,
  useGetPrivacyQuery,
  useUpdatePrivacyMutation,
  useGetTermsQuery,
  useUpdateTermsMutation,
  useGetSyndicateTermsQuery,
  useUpdateSyndicateTermsMutation,
  useGetGiveawayTermsQuery,
  useUpdateGiveawayTermsMutation,
} = userApi
