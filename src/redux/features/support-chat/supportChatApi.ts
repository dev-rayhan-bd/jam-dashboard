import { baseApi } from "@/redux/api/baseApi";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface TSupportUser {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  memberNumber?: string;
  image?: string;
  role?: string;
}

export interface TSupportSession {
  _id: string;
  user: TSupportUser | null;
  assignedAdmin?: TSupportUser | null;
  status: "open" | "in-progress" | "resolved" | "closed";
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCountUser?: number;
  unreadCountAdmin?: number;
  createdAt: string;
}

export interface TSupportMessage {
  _id: string;
  supportSession: string;
  sender: TSupportUser | null;
  senderRole: "user" | "admin";
  text?: string;
  file?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface TMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

// ─── Query Argument Types ─────────────────────────────────────────────────────

export interface TGetSessionsParams {
  status?: "open" | "in-progress" | "resolved" | "closed";
  page?: number;
  limit?: number;
  searchTerm?: string;
}

export interface TGetMessagesParams {
  sessionId: string;
  page?: number;
  limit?: number;
  sort?: string;
}

export interface TUpdateStatusPayload {
  sessionId: string;
  status: "open" | "in-progress" | "resolved" | "closed";
}

// ─── Response Types ───────────────────────────────────────────────────────────

export interface TSessionsResponse {
  success: boolean;
  message?: string;
  data: {
    meta: TMeta;
    result: TSupportSession[];
  };
}

export interface TMessagesResponse {
  success: boolean;
  message?: string;
  data: {
    meta: TMeta;
    result: TSupportMessage[];
    session: {
      _id: string;
      status: TSupportSession["status"];
      unreadCountAdmin: number;
    };
  };
}

export interface TSendMessageResponse {
  success: boolean;
  message?: string;
  data: {
    message: TSupportMessage;
    session: TSupportSession;
  };
}

export interface TUpdateStatusResponse {
  success: boolean;
  message?: string;
  data: TSupportSession;
}

// ─── API Slice ────────────────────────────────────────────────────────────────

export const supportChatApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // A. Fetch all support chat sessions (admin inbox)
    getSupportSessions: builder.query<TSessionsResponse, TGetSessionsParams | void>({
      query: (params) => ({
        url: "/support-chat/admin/sessions",
        method: "GET",
        params: params || {},
      }),
      providesTags: ["support-chat"],
    }),

    // B. Fetch message history for a specific session
    getSupportMessages: builder.query<TMessagesResponse, TGetMessagesParams>({
      query: ({ sessionId, ...params }) => ({
        url: `/support-chat/session/${sessionId}/messages`,
        method: "GET",
        params,
      }),
      providesTags: (_result, _error, { sessionId }) => [
        { type: "support-chat", id: sessionId },
      ],
    }),

    // C. Send a support message (admin reply) — multipart/form-data
    sendSupportMessage: builder.mutation<TSendMessageResponse, FormData>({
      query: (formData) => ({
        url: "/support-chat/send-message",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["support-chat"],
    }),

    // D. Update support session status
    updateSupportSessionStatus: builder.mutation<TUpdateStatusResponse, TUpdateStatusPayload>({
      query: ({ sessionId, status }) => ({
        url: `/support-chat/session/${sessionId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["support-chat"],
    }),
  }),
});

export const {
  useGetSupportSessionsQuery,
  useLazyGetSupportSessionsQuery,
  useGetSupportMessagesQuery,
  useLazyGetSupportMessagesQuery,
  useSendSupportMessageMutation,
  useUpdateSupportSessionStatusMutation,
} = supportChatApi;
