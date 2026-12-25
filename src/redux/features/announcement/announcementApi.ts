import { baseApi } from "@/redux/api/baseApi";

export interface TAnnouncementUser {
  _id: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  memberNumber?: string;
  image?: string;
}

export interface TAnnouncementMusic {
  _id: string;
  title: string;
  audioUrl: string;
  category?: string;
}

export interface TAnnouncement {
  _id: string;
  user?: TAnnouncementUser;
  content: string; // URL of image or video
  contentType: "image" | "video";
  music?: TAnnouncementMusic | null;
  title: string;
  caption: string;
  category?: string;
  hearts?: string[];
  heartCount?: number;
  isPremium?: boolean;
  isDeleted?: boolean;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  isOwnStory?: boolean;
  isOwnAnnouncement?: boolean;
  isHearted?: boolean;
  isSaved?: boolean;
  timeAgo?: string;
}

export interface TAnnouncementResponse {
  success: boolean;
  message?: string;
  statusCode?: number;
  data: TAnnouncement[];
}

export interface TSingleAnnouncementResponse {
  success: boolean;
  message?: string;
  statusCode?: number;
  data: TAnnouncement;
}

export const announcementApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAnnouncements: builder.query<TAnnouncementResponse, { searchTerm?: string } | void>({
      query: (params) => ({
        url: "/announcements",
        method: "GET",
        params: params || {},
      }),
      providesTags: ["announcement"],
    }),
    createAnnouncement: builder.mutation<TSingleAnnouncementResponse, FormData>({
      query: (formData) => ({
        url: "/announcements/create",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["announcement"],
    }),
    deleteAnnouncement: builder.mutation<{ success: boolean; message?: string }, string>({
      query: (id) => ({
        url: `/announcements/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["announcement"],
    }),
  }),
});

export const {
  useGetAnnouncementsQuery,
  useCreateAnnouncementMutation,
  useDeleteAnnouncementMutation,
} = announcementApi;
