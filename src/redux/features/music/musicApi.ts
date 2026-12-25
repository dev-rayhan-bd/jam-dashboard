import { baseApi } from "@/redux/api/baseApi";

export interface TMusic {
  _id: string;
  title: string;
  category: string;
  audioUrl: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface TMusicResponse {
  success: boolean;
  message?: string;
  data: {
    result: TMusic[];
    meta: TMeta;
  };
}

export interface TCategoryResponse {
  success: boolean;
  message?: string;
  data: string[];
}

export const musicApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMusicLibrary: builder.query<TMusicResponse, { searchTerm?: string; category?: string; page?: number; limit?: number }>({
      query: (params) => ({
        url: "/music",
        method: "GET",
        params,
      }),
      providesTags: ["music"],
    }),
    getCategories: builder.query<TCategoryResponse, void>({
      query: () => ({
        url: "/music/categories",
        method: "GET",
      }),
      providesTags: ["music"],
    }),
    uploadMusic: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: "/music/upload",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["music"],
    }),
    deleteMusic: builder.mutation<any, string>({
      query: (id) => ({
        url: `/music/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["music"],
    }),
    toggleFavorite: builder.mutation<any, string>({
      query: (id) => ({
        url: `/music/favorite/${id}`,
        method: "POST",
      }),
      invalidatesTags: ["music"],
    }),
  }),
});

export const {
  useGetMusicLibraryQuery,
  useLazyGetMusicLibraryQuery,
  useGetCategoriesQuery,
  useUploadMusicMutation,
  useDeleteMusicMutation,
  useToggleFavoriteMutation,
} = musicApi;
