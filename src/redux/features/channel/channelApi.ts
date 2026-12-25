import { baseApi } from '../../api/baseApi';

export const channelApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPendingChannels: builder.query<any, string | void>({
      query: (status) => ({
        url: `/channels/admin/pending-channels${status ? `?approvalStatus=${status}` : ''}`,
        method: 'GET',
      }),
      providesTags: ['channel'],
    }),
    reviewChannel: builder.mutation<any, { id: string; data: { status: 'approved' | 'rejected' } }>({
      query: ({ id, data }) => ({
        url: `/channels/admin/review-channel/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['channel'],
    }),
  }),
});

export const {
  useGetPendingChannelsQuery,
  useReviewChannelMutation,
} = channelApi;
