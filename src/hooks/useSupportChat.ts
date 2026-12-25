import { useEffect, useRef, useState, useCallback } from "react";
import { getSocket } from "@/lib/socket";
import { useAppSelector } from "@/redux/hooks";
import type { TSupportMessage, TSupportSession } from "@/redux/features/support-chat/supportChatApi";

// ─── Payload shapes from the socket ──────────────────────────────────────────

export interface TReceiveMessagePayload {
  message: TSupportMessage;
  session: TSupportSession;
}

export interface TAlertPayload {
  message: TSupportMessage;
  session: TSupportSession;
}

export interface TTypingPayload {
  userId: string;
  sessionId: string;
}

// ─── Hook Options ─────────────────────────────────────────────────────────────

interface UseSupportChatOptions {
  activeSessionId: string | null;
  /** Called when any session list item needs to be refreshed (unread counts, last message) */
  onSessionUpdate?: (session: TSupportSession) => void;
  /** Called when NEW_SUPPORT_MESSAGE_ALERT fires for any session */
  onNewMessageAlert?: (payload: TAlertPayload) => void;
  /** Called when SUPPORT_STATUS_CHANGED fires for the active session */
  onStatusChanged?: (updatedSession: TSupportSession) => void;
}

// ─── Hook Return ──────────────────────────────────────────────────────────────

interface UseSupportChatReturn {
  realtimeMessages: TSupportMessage[];
  setRealtimeMessages: React.Dispatch<React.SetStateAction<TSupportMessage[]>>;
  isUserTyping: boolean;
  emitTyping: () => void;
  emitStopTyping: () => void;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useSupportChat = ({
  activeSessionId,
  onSessionUpdate,
  onNewMessageAlert,
  onStatusChanged,
}: UseSupportChatOptions): UseSupportChatReturn => {
  const token = useAppSelector((state) => state.auth.token) as string;
  const [realtimeMessages, setRealtimeMessages] = useState<TSupportMessage[]>([]);
  const [isUserTyping, setIsUserTyping] = useState(false);

  // Debounce timer ref for stop-typing
  const stopTypingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Join session room when activeSessionId changes ──────────────────────────
  useEffect(() => {
    if (!token) return;
    const socket = getSocket(token);

    if (activeSessionId) {
      socket.emit("JOIN_SUPPORT_SESSION", activeSessionId);
    }
  }, [activeSessionId, token]);

  // ── Attach event listeners ──────────────────────────────────────────────────
  useEffect(() => {
    if (!token) return;
    const socket = getSocket(token);

    // Real-time message in the active chat
    const handleReceiveMessage = (payload: TReceiveMessagePayload) => {
      const { message, session } = payload;

      if (activeSessionId && session._id === activeSessionId) {
        setRealtimeMessages((prev) => [...prev, message]);
      }

      onSessionUpdate?.(session);
    };

    // Global alert for any new user message (for unread badge / toast)
    const handleNewAlert = (payload: TAlertPayload) => {
      onNewMessageAlert?.(payload);
    };

    // User typing indicators
    const handleTyping = ({ sessionId }: TTypingPayload) => {
      if (sessionId === activeSessionId) setIsUserTyping(true);
    };

    const handleStopTyping = ({ sessionId }: TTypingPayload) => {
      if (sessionId === activeSessionId) setIsUserTyping(false);
    };

    // Session status changed (e.g. another admin resolves ticket)
    const handleStatusChanged = (updatedSession: TSupportSession) => {
      if (updatedSession._id === activeSessionId) {
        onStatusChanged?.(updatedSession);
      }
    };

    socket.on("RECEIVE_SUPPORT_MESSAGE", handleReceiveMessage);
    socket.on("NEW_SUPPORT_MESSAGE_ALERT", handleNewAlert);
    socket.on("USER_SUPPORT_TYPING", handleTyping);
    socket.on("USER_SUPPORT_STOP_TYPING", handleStopTyping);
    socket.on("SUPPORT_STATUS_CHANGED", handleStatusChanged);

    return () => {
      socket.off("RECEIVE_SUPPORT_MESSAGE", handleReceiveMessage);
      socket.off("NEW_SUPPORT_MESSAGE_ALERT", handleNewAlert);
      socket.off("USER_SUPPORT_TYPING", handleTyping);
      socket.off("USER_SUPPORT_STOP_TYPING", handleStopTyping);
      socket.off("SUPPORT_STATUS_CHANGED", handleStatusChanged);
    };
  }, [activeSessionId, token, onSessionUpdate, onNewMessageAlert, onStatusChanged]);

  // ── Clear real-time messages when session changes ───────────────────────────
  useEffect(() => {
    setRealtimeMessages([]);
    setIsUserTyping(false);
  }, [activeSessionId]);

  // ── Typing emitters ─────────────────────────────────────────────────────────
  const emitTyping = useCallback(() => {
    if (!token || !activeSessionId) return;
    const socket = getSocket(token);
    socket.emit("SUPPORT_TYPING", { sessionId: activeSessionId });

    // Auto stop-typing after 2s of no new keystrokes
    if (stopTypingTimer.current) clearTimeout(stopTypingTimer.current);
    stopTypingTimer.current = setTimeout(() => {
      socket.emit("SUPPORT_STOP_TYPING", { sessionId: activeSessionId });
    }, 2000);
  }, [token, activeSessionId]);

  const emitStopTyping = useCallback(() => {
    if (!token || !activeSessionId) return;
    const socket = getSocket(token);
    if (stopTypingTimer.current) clearTimeout(stopTypingTimer.current);
    socket.emit("SUPPORT_STOP_TYPING", { sessionId: activeSessionId });
  }, [token, activeSessionId]);

  return {
    realtimeMessages,
    setRealtimeMessages,
    isUserTyping,
    emitTyping,
    emitStopTyping,
  };
};
