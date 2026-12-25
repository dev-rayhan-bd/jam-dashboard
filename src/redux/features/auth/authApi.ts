import { baseApi } from '../../api/baseApi'

export interface LoginRequest {
  email: string
  password: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface VerifyOtpRequest {
  email: string
  otp: string
}

export interface ResendOtpRequest {
  email: string
}

export interface ResetPasswordRequest {
  email: string
  otp: string
  password: string
}

export interface UpdateAdminProfileRequest {
  name?: string
  avatar?: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export interface AuthResponse {
  token: string
  user: {
    id: string
    email: string
    name?: string
    avatar?: string
    [key: string]: any
  }
}
export interface TUser {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: string;
  status: string;
  image?: string;
  memberNumber?: string;
  [key: string]: any; 
}
export interface TAuthResponse {
  success: boolean;
  message: string;
  statusCode: number;
  data: {
    accessToken: string;
    refreshToken: string;
    user: TUser;
  };
}

export const authApi = baseApi.injectEndpoints({
  endpoints: builder => ({
login: builder.mutation<TAuthResponse, LoginRequest>({
  query: credentials => ({
    url: '/auth/login',
    method: 'POST',
    body: credentials,
  }),
  invalidatesTags: ['user'],
}),
    forgotPassword: builder.mutation<{ message: string }, ForgotPasswordRequest>({
      query: body => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body,
      }),
    }),
    verifyOtp: builder.mutation<{ message: string }, VerifyOtpRequest>({
      query: body => ({
        url: '/auth/verify-otp',
        method: 'POST',
        body,
      }),
    }),
    resendOtp: builder.mutation<{ message: string }, ResendOtpRequest>({
      query: body => ({
        url: '/auth/resend-otp',
        method: 'POST',
        body,
      }),
    }),
    resetPassword: builder.mutation<{ message: string }, ResetPasswordRequest>({
      query: body => ({
        url: '/auth/reset-password',
        method: 'POST',
        body,
      }),
    }),
    updateAdminProfile: builder.mutation<{
      user: AuthResponse['user']
    }, UpdateAdminProfileRequest>({
      query: body => ({
        url: '/auth/update-profile',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['user'],
    }),
changePassword: builder.mutation<{ message: string }, ChangePasswordRequest>({
  query: body => ({
    url: '/auth/change-password', 
    method: 'POST',
    body,
  }),
}),
  }),
  overrideExisting: false,
})

export const {
  useLoginMutation,
  useForgotPasswordMutation,
  useVerifyOtpMutation,
  useResendOtpMutation,
  useResetPasswordMutation,
  useUpdateAdminProfileMutation,
  useChangePasswordMutation,
} = authApi
