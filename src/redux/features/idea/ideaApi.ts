import { baseApi } from "@/redux/api/baseApi";

export interface TIdeaUser {
  _id: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  memberNumber?: string;
  image?: string;
  email?: string;
}

export interface TIdea {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: "pending" | "active" | "rejected";
  user: TIdeaUser;
  createdAt: string;
  updatedAt: string;
}

export interface TMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface TIdeasResponse {
  success: boolean;
  message?: string;
  data: {
    result: TIdea[];
    meta: TMeta;
  };
}

export interface TCategoriesResponse {
  success: boolean;
  message?: string;
  data: string[];
}

export const ideaApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllIdeas: builder.query<
      TIdeasResponse,
      { page?: number; limit?: number; search?: string; status?: string }
    >({
      query: (params) => ({
        url: "/ideas",
        method: "GET",
        params,
      }),
      providesTags: ["idea"],
    }),

    getIdeaCategories: builder.query<TCategoriesResponse, void>({
      query: () => ({
        url: "/ideas/categories",
        method: "GET",
      }),
      providesTags: ["idea"],
    }),

    updateIdeaStatus: builder.mutation<
      any,
      { id: string; status: "active" | "rejected" }
    >({
      query: ({ id, status }) => ({
        url: `/ideas/admin/status/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["idea"],
    }),
  }),
});

export const {
  useGetAllIdeasQuery,
  useGetIdeaCategoriesQuery,
  useUpdateIdeaStatusMutation,
} = ideaApi;
