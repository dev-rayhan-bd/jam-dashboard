import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const baseApi = createApi({
  reducerPath: 'baseApi',
  baseQuery: fetchBaseQuery({
    // baseUrl: 'http://localhost:5011/api/v1', 
    // baseUrl: 'http://10.10.28.81:5011/api/v1', 
    // baseUrl: 'http://13.238.237.114/api/v1',  
    baseUrl: 'https://api.un4seenworld.com/api/v1',  
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as { auth: { token: string | null } }).auth?.token
      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
      }  
      return headers 
    },
  }),
  tagTypes: ['user', 'prize', 'giveaway', 'competition', 'report', 'crew-choice', 'brand', 'music', 'points', 'about', 'privacy', 'terms', 'syndicate-terms', 'giveaway-terms', 'test-rider', 'ride', 'idea', 'stats', 'shopify', 'social-share', 'channel', 'announcement', 'support-chat'],
  endpoints: () => ({}),
}) 

