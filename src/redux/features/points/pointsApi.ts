import { baseApi } from '../../api/baseApi'

export interface PointSettings {
  daily_login: number
  profile_completion: number
  social_share: number
  google_review: number
  bike_winner: number
  birthday_bonus: number
  referral_sender: number
  referral_receiver: number
  redeem_threshold: number
  redeem_value_nzd: number
  [key: string]: number
}

export interface PointSettingsResponse {
  success: boolean
  message: string
  data: PointSettings
}

export const pointsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getPointsSettings: builder.query<PointSettingsResponse, void>({
      query: () => ({
        url: '/point-setting/admin/settings',
        method: 'GET',
      }),
      providesTags: ['points'],
    }),
    updatePointsSettings: builder.mutation<PointSettingsResponse, Partial<PointSettings>>({
      query: body => ({
        url: '/point-setting/admin/update-settings',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['points'],
    }),
    updateUserPoints: builder.mutation<any, { id: string, data: { action: 'add' | 'deduct' | 'set', points: number, description?: string } }>({
      query: ({ id, data }) => ({
        url: `/shred-points/admin/update-user-points/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['user'], // invalidates user list to refresh user data if necessary
    }),
  }),
  overrideExisting: false,
})

export const {
  useGetPointsSettingsQuery,
  useUpdatePointsSettingsMutation,
  useUpdateUserPointsMutation,
} = pointsApi
