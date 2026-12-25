import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  Search,
  Send,
  Paperclip,
  X,
  ChevronDown,
  MessageSquareHeart,
  Loader2,
  CheckCheck,
  FileText,
  Headphones,
  RefreshCw,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/redux/hooks";
import {
  useLazyGetSupportSessionsQuery,
  useGetSupportMessagesQuery,
  useSendSupportMessageMutation,
  useUpdateSupportSessionStatusMutation,
  type TSupportSession,
  type TSupportMessage,
  type TSupportUser,
} from "@/redux/features/support-chat/supportChatApi";
import { useSupportChat } from "@/hooks/useSupportChat";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "in-progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
] as const;

type StatusFilter = (typeof STATUS_OPTIONS)[number]["value"];

const STATUS_COLORS: Record<string, string> = {
  open: "bg-emerald-100 text-emerald-700 border-emerald-200",
  "in-progress": "bg-amber-100 text-amber-700 border-amber-200",
  resolved: "bg-blue-100 text-blue-700 border-blue-200",
  closed: "bg-gray-100 text-gray-500 border-gray-200",
};

const STATUS_LABELS: Record<string, string> = {
  all: "All",
  open: "Open",
  "in-progress": "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

const STATUS_DOT: Record<string, string> = {
  open: "bg-emerald-500",
  "in-progress": "bg-amber-500",
  resolved: "bg-blue-500",
  closed: "bg-gray-400",
};

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = (now.getTime() - d.getTime()) / 1000;
  if (diff < 60) return "now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  const days = Math.floor(diff / 86400);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d`;
  return d.toLocaleDateString();
}

function formatFullTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(firstName?: string, lastName?: string): string {
  return `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase() || "?";
}

// The API returns null when the linked user record no longer resolves.
function getUserName(user?: TSupportUser | null): string {
  return [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Unknown user";
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function AvatarOrImage({
  image,
  firstName,
  lastName,
  size = 40,
  className = "",
}: {
  image?: string;
  firstName?: string;
  lastName?: string;
  size?: number;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  if (image && !imgError) {
    return (
      <img
        src={image}
        alt={`${firstName} ${lastName}`}
        style={{ width: size, height: size }}
        className={cn("rounded-full object-cover flex-shrink-0", className)}
        onError={() => setImgError(true)}
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size, fontSize: size * 0.35 }}
      className={cn(
        "rounded-full flex items-center justify-center font-semibold flex-shrink-0",
        "bg-gradient-to-br from-[#00AAFF] to-[#0077CC] text-white",
        className
      )}
    >
      {getInitials(firstName, lastName)}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-3 animate-in fade-in slide-in-from-bottom-2">
      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
        <User size={14} className="text-gray-500" />
      </div>
      <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full bg-gray-400"
              style={{
                animation: `typing-bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function SupportChatPage() {
  const token = useAppSelector((s) => s.auth.token) as string;

  // ── Filter / search state ───────────────────────────────────────────────────
  const [activeFilter, setActiveFilter] = useState<StatusFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search input 400ms
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 400);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // ── Sessions state & Messenger-style infinite scroll ───────────────────────
  const [sessionPage, setSessionPage] = useState(1);
  const [hasMoreSessions, setHasMoreSessions] = useState(true);
  const [isFetchingMoreSessions, setIsFetchingMoreSessions] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [totalSessionsCount, setTotalSessionsCount] = useState(0);

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [localSessions, setLocalSessions] = useState<TSupportSession[]>([]);
  const [activeSessionDetails, setActiveSessionDetails] =
    useState<TSupportSession | null>(null);

  const [triggerFetchSessions] = useLazyGetSupportSessionsQuery();

  const sentinelRef = useRef<HTMLDivElement>(null);
  const sessionListContainerRef = useRef<HTMLDivElement>(null);

  // Initial fetch on tab filter / search change
  const fetchInitialSessions = useCallback(async () => {
    setIsInitialLoading(true);
    setSessionPage(1);
    setHasMoreSessions(true);

    try {
      const res = await triggerFetchSessions({
        page: 1,
        limit: 15,
        ...(activeFilter !== "all" ? { status: activeFilter } : {}),
        ...(debouncedSearch.trim() ? { searchTerm: debouncedSearch.trim() } : {}),
      }).unwrap();

      if (res?.data) {
        setLocalSessions(res.data.result || []);
        setTotalSessionsCount(res.data.meta?.total ?? 0);
        const totalPage = res.data.meta?.totalPage ?? 1;
        setHasMoreSessions(1 < totalPage);
      }
    } catch (err) {
      console.error("Failed to load sessions:", err);
    } finally {
      setIsInitialLoading(false);
    }
  }, [activeFilter, debouncedSearch, triggerFetchSessions]);

  useEffect(() => {
    fetchInitialSessions();
  }, [fetchInitialSessions]);

  // Load more sessions on scroll (Messenger style)
  const loadMoreSessions = useCallback(async () => {
    if (!hasMoreSessions || isInitialLoading || isFetchingMoreSessions) return;
    setIsFetchingMoreSessions(true);
    const nextPage = sessionPage + 1;

    try {
      const res = await triggerFetchSessions({
        page: nextPage,
        limit: 15,
        ...(activeFilter !== "all" ? { status: activeFilter } : {}),
        ...(debouncedSearch.trim() ? { searchTerm: debouncedSearch.trim() } : {}),
      }).unwrap();

      if (res?.data?.result && res.data.result.length > 0) {
        setLocalSessions((prev) => {
          const existingIds = new Set(prev.map((s) => s._id));
          const newItems = res.data.result.filter((s) => !existingIds.has(s._id));
          return [...prev, ...newItems];
        });
        setSessionPage(nextPage);
        setTotalSessionsCount(res.data.meta?.total ?? 0);
        const totalPage = res.data.meta?.totalPage ?? 1;
        if (nextPage >= totalPage) {
          setHasMoreSessions(false);
        }
      } else {
        setHasMoreSessions(false);
      }
    } catch (err) {
      console.error("Failed to load more sessions:", err);
    } finally {
      setIsFetchingMoreSessions(false);
    }
  }, [
    hasMoreSessions,
    isInitialLoading,
    isFetchingMoreSessions,
    sessionPage,
    activeFilter,
    debouncedSearch,
    triggerFetchSessions,
  ]);

  // IntersectionObserver: automatically fills screen height and triggers next page on scroll
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0]?.isIntersecting &&
          hasMoreSessions &&
          !isInitialLoading &&
          !isFetchingMoreSessions
        ) {
          loadMoreSessions();
        }
      },
      {
        root: sessionListContainerRef.current,
        threshold: 0.1,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMoreSessions, isInitialLoading, isFetchingMoreSessions, loadMoreSessions]);

  const activeSession = useMemo(
    () => localSessions.find((s) => s._id === activeSessionId) ?? activeSessionDetails,
    [localSessions, activeSessionId, activeSessionDetails]
  );

  // ── Messages query ──────────────────────────────────────────────────────────
  const { data: messagesData, isLoading: messagesLoading } =
    useGetSupportMessagesQuery(
      activeSessionId
        ? { sessionId: activeSessionId, page: 1, limit: 100, sort: "createdAt" }
        : { sessionId: "" },
      { skip: !activeSessionId }
    );

  const historyMessages = messagesData?.data?.result ?? [];

  // ── Socket / real-time ──────────────────────────────────────────────────────
  const handleSessionUpdate = useCallback(
    (updatedSession: TSupportSession) => {
      setLocalSessions((prev) => {
        const idx = prev.findIndex((s) => s._id === updatedSession._id);
        if (idx === -1) {
          return [updatedSession, ...prev];
        }
        // Move updated session to top (Messenger style!)
        const target = { ...prev[idx], ...updatedSession };
        const rest = prev.filter((_, i) => i !== idx);
        return [target, ...rest];
      });
    },
    []
  );

  const handleNewAlert = useCallback(
    ({ session }: { session: TSupportSession; message: TSupportMessage }) => {
      toast.info(`💬 New message from ${getUserName(session.user)}`, {
        description: session.lastMessage,
        duration: 4000,
      });
      handleSessionUpdate(session);
    },
    [handleSessionUpdate]
  );

  const handleStatusChanged = useCallback((updated: TSupportSession) => {
    setLocalSessions((prev) =>
      prev.map((s) => (s._id === updated._id ? { ...s, ...updated } : s))
    );
    if (activeSessionId === updated._id) {
      setActiveSessionDetails(updated);
    }
  }, [activeSessionId]);

  const { realtimeMessages, setRealtimeMessages, isUserTyping, emitTyping, emitStopTyping } =
    useSupportChat({
      activeSessionId,
      onSessionUpdate: handleSessionUpdate,
      onNewMessageAlert: handleNewAlert,
      onStatusChanged: handleStatusChanged,
    });

  // All messages to display = history + real-time (deduplicated)
  const allMessages = useMemo(() => {
    const realtimeIds = new Set(realtimeMessages.map((m) => m._id));
    const history = historyMessages.filter((m) => !realtimeIds.has(m._id));
    return [...history, ...realtimeMessages];
  }, [historyMessages, realtimeMessages]);

  // ── Message composer state ──────────────────────────────────────────────────
  const [messageText, setMessageText] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachedFile(file);
    if (file.type.startsWith("image/")) {
      setFilePreview(URL.createObjectURL(file));
    } else {
      setFilePreview(null);
    }
  };

  const clearAttachment = () => {
    setAttachedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Send message ────────────────────────────────────────────────────────────
  const [sendMessage, { isLoading: isSending }] = useSendSupportMessageMutation();

  const handleSend = async () => {
    if (!activeSessionId) return;
    const trimmed = messageText.trim();
    if (!trimmed && !attachedFile) return;

    const formData = new FormData();
    formData.append(
      "data",
      JSON.stringify({ sessionId: activeSessionId, text: trimmed })
    );
    if (attachedFile) formData.append("file", attachedFile);

    try {
      emitStopTyping();
      const result = await sendMessage(formData).unwrap();
      setMessageText("");
      clearAttachment();
      // Append to real-time list so it appears instantly
      setRealtimeMessages((prev) => {
        const exists = prev.some((m) => m._id === result.data.message._id);
        return exists ? prev : [...prev, result.data.message];
      });
    } catch {
      toast.error("Failed to send message. Please try again.");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Status update ───────────────────────────────────────────────────────────
  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateSupportSessionStatusMutation();
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const statusDropdownRef = useRef<HTMLDivElement>(null);

  // Close status dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(e.target as Node)
      ) {
        setStatusDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleStatusChange = async (
    newStatus: TSupportSession["status"]
  ) => {
    if (!activeSessionId) return;
    try {
      await updateStatus({ sessionId: activeSessionId, status: newStatus }).unwrap();
      setLocalSessions((prev) =>
        prev.map((s) => (s._id === activeSessionId ? { ...s, status: newStatus } : s))
      );
      setActiveSessionDetails((prev) => (prev ? { ...prev, status: newStatus } : null));
      setStatusDropdownOpen(false);
      toast.success(`Session status updated to "${STATUS_LABELS[newStatus] || newStatus}"`);
    } catch {
      toast.error("Failed to update session status.");
    }
  };

  // ── Auto-scroll messages ────────────────────────────────────────────────────
  const messagesEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessages, isUserTyping]);

  // ── Select a session ────────────────────────────────────────────────────────
  const handleSelectSession = (session: TSupportSession) => {
    setActiveSessionId(session._id);
    setActiveSessionDetails(session);
    setMessageText("");
    clearAttachment();
    // Mark admin unread count as 0 locally
    setLocalSessions((prev) =>
      prev.map((s) =>
        s._id === session._id ? { ...s, unreadCountAdmin: 0 } : s
      )
    );
  };

  // ── Token check ─────────────────────────────────────────────────────────────
  if (!token) return null;

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Typing dots keyframe animation */}
      <style>{`
        @keyframes typing-bounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
          30% { transform: translateY(-6px); opacity: 1; }
        }
      `}</style>

      <div className="flex flex-col h-[calc(100vh-64px)]">
        {/* ── Page Header ───────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00AAFF] to-[#0055CC] flex items-center justify-center shadow-md shadow-blue-200">
              <Headphones size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Support Chat</h1>
              <p className="text-xs text-gray-500">
                {totalSessionsCount} active sessions
              </p>
            </div>
          </div>
          <button
            id="support-chat-refresh-btn"
            onClick={() => fetchInitialSessions()}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-[#00AAFF] hover:bg-blue-50 rounded-xl transition-all cursor-pointer"
          >
            <RefreshCw size={15} className={cn(isInitialLoading && "animate-spin")} />
            Refresh
          </button>
        </div>

        {/* ── Two-panel layout ──────────────────────────────────────────────── */}
        <div className="flex flex-1 gap-4 min-h-0">

          {/* ════════════════════════════════════════════════════════════════════
              LEFT PANEL — Session List
          ═══════════════════════════════════════════════════════════════════════ */}
          <div className="w-[350px] flex-shrink-0 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

            {/* Search */}
            <div className="p-3 border-b border-gray-50">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="support-chat-search"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search user, email, member #..."
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#00AAFF] transition-all placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* Status filter tabs - complete visibility without clipping */}
            <div className="flex items-center gap-1.5 p-2.5 border-b border-gray-50 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  id={`support-filter-${opt.value}`}
                  onClick={() => setActiveFilter(opt.value)}
                  className={cn(
                    "flex-shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap",
                    activeFilter === opt.value
                      ? "bg-[#00AAFF] text-white shadow-sm font-semibold"
                      : "text-gray-500 hover:bg-gray-50"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Session list (Messenger-style scrollable) */}
            <div
              ref={sessionListContainerRef}
              className="flex-1 overflow-y-auto"
            >
              {isInitialLoading ? (
                <div className="flex flex-col items-center justify-center h-48 gap-2">
                  <Loader2 className="animate-spin text-[#00AAFF]" size={26} />
                  <span className="text-xs text-gray-400">Loading conversations...</span>
                </div>
              ) : localSessions.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-center px-4">
                  <MessageSquareHeart size={36} className="text-gray-300 mb-2" />
                  <p className="text-sm font-medium text-gray-500">No sessions found</p>
                  <p className="text-xs text-gray-400 mt-1">Try changing filter tabs or search query</p>
                </div>
              ) : (
                <>
                  {localSessions.map((session) => {
                    const isActive = session._id === activeSessionId;
                    const unread = session.unreadCountAdmin ?? 0;
                    return (
                      <button
                        key={session._id}
                        id={`session-item-${session._id}`}
                        onClick={() => handleSelectSession(session)}
                        className={cn(
                          "w-full flex items-start gap-3 px-4 py-3.5 border-b border-gray-50 transition-all text-left cursor-pointer",
                          isActive
                            ? "bg-blue-50 border-l-2 border-l-[#00AAFF]"
                            : "hover:bg-gray-50"
                        )}
                      >
                      <div className="relative flex-shrink-0">
                        <AvatarOrImage
                          image={session.user?.image}
                          firstName={session.user?.firstName}
                          lastName={session.user?.lastName}
                          size={42}
                        />
                        {/* Online dot */}
                        <span
                          className={cn(
                            "absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white",
                            STATUS_DOT[session.status]
                          )}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <p className={cn("text-sm font-semibold truncate", isActive ? "text-[#0077CC]" : "text-gray-800")}>
                            {getUserName(session.user)}
                          </p>
                          <span className="text-[10px] text-gray-400 flex-shrink-0 ml-1">
                            {session.lastMessageAt ? formatTime(session.lastMessageAt) : ""}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs text-gray-500 truncate flex-1">
                            {session.lastMessage ?? "No messages yet"}
                          </p>
                          {unread > 0 && (
                            <span className="flex-shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-[#00AAFF] text-white text-[10px] font-bold flex items-center justify-center">
                              {unread > 99 ? "99+" : unread}
                            </span>
                          )}
                        </div>
                        {session.user?.memberNumber && (
                          <p className="text-[10px] text-gray-400 mt-0.5">{session.user?.memberNumber}</p>
                        )}
                      </div>
                    </button>
                  );
                })}

                {/* Sentinel for infinite scroll */}
                <div ref={sentinelRef} className="h-2" />

                {/* Bottom loader while fetching more */}
                {isFetchingMoreSessions && (
                  <div className="py-3 flex items-center justify-center gap-2 text-xs text-gray-400">
                    <Loader2 className="animate-spin text-[#00AAFF]" size={16} />
                    <span>Loading more conversations...</span>
                  </div>
                )}

                {/* End of results hint */}
                {!hasMoreSessions && localSessions.length > 8 && (
                  <div className="py-3 text-center text-[11px] text-gray-300">
                    All conversations loaded
                  </div>
                )}
              </>
            )}
          </div>
        </div>

          {/* ════════════════════════════════════════════════════════════════════
              RIGHT PANEL — Chat Window
          ═══════════════════════════════════════════════════════════════════════ */}
          <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden min-w-0">

            {activeSession ? (
              <>
                {/* ── Chat header ───────────────────────────────────────────── */}
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 flex-shrink-0 bg-white">
                  <div className="flex items-center gap-3">
                    <AvatarOrImage
                      image={activeSession.user?.image}
                      firstName={activeSession.user?.firstName}
                      lastName={activeSession.user?.lastName}
                      size={40}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-800 text-sm">
                          {getUserName(activeSession.user)}
                        </p>
                        {activeSession.user?.memberNumber && (
                          <span className="text-xs text-gray-400 font-medium">
                            {activeSession.user?.memberNumber}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        {activeSession.user?.email}
                        {activeSession.assignedAdmin && (
                          <> &middot; Assigned to{" "}
                            <span className="text-[#00AAFF] font-medium">
                              {activeSession.assignedAdmin.firstName} {activeSession.assignedAdmin.lastName}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Status dropdown */}
                  <div className="relative" ref={statusDropdownRef}>
                    <button
                      id="support-status-dropdown-btn"
                      onClick={() => setStatusDropdownOpen((v) => !v)}
                      disabled={isUpdatingStatus}
                      className={cn(
                        "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all",
                        STATUS_COLORS[activeSession.status],
                        "hover:opacity-80 cursor-pointer"
                      )}
                    >
                      <span
                        className={cn("w-2 h-2 rounded-full", STATUS_DOT[activeSession.status])}
                      />
                      {STATUS_LABELS[activeSession.status] || activeSession.status}
                      {isUpdatingStatus ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <ChevronDown size={12} className={cn("transition-transform", statusDropdownOpen && "rotate-180")} />
                      )}
                    </button>

                    {statusDropdownOpen && (
                      <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-xl shadow-lg border border-gray-100 z-10 animate-in fade-in slide-in-from-top-1 duration-150 py-1">
                        {(["open", "in-progress", "resolved", "closed"] as TSupportSession["status"][]).map((s) => (
                          <button
                            key={s}
                            id={`status-option-${s}`}
                            onClick={() => handleStatusChange(s)}
                            className={cn(
                              "w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-gray-50 transition-colors cursor-pointer",
                              activeSession.status === s ? "font-semibold text-[#00AAFF]" : "text-gray-700"
                            )}
                          >
                            <span className={cn("w-2 h-2 rounded-full", STATUS_DOT[s])} />
                            {STATUS_LABELS[s]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* ── Messages area ─────────────────────────────────────────── */}
                <div
                  id="support-messages-container"
                  className="flex-1 overflow-y-auto px-5 py-4 space-y-1"
                  style={{ background: "linear-gradient(180deg, #f8faff 0%, #ffffff 100%)" }}
                  onClick={() => setStatusDropdownOpen(false)}
                >
                  {messagesLoading ? (
                    <div className="flex items-center justify-center h-full">
                      <Loader2 className="animate-spin text-[#00AAFF]" size={28} />
                    </div>
                  ) : allMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <MessageSquareHeart size={48} className="text-gray-200 mb-3" />
                      <p className="text-sm text-gray-400 font-medium">No messages yet</p>
                      <p className="text-xs text-gray-300 mt-1">Send the first reply to get started</p>
                    </div>
                  ) : (
                    allMessages.map((msg, idx) => {
                      const isAdmin = msg.senderRole === "admin";
                      const showAvatar =
                        idx === 0 ||
                        allMessages[idx - 1]?.senderRole !== msg.senderRole;

                      return (
                        <div
                          key={msg._id}
                          className={cn(
                            "flex items-end gap-2 mb-1",
                            isAdmin ? "flex-row-reverse" : "flex-row"
                          )}
                        >
                          {/* Avatar placeholder for alignment */}
                          <div className="w-8 flex-shrink-0">
                            {showAvatar && (
                              <AvatarOrImage
                                image={msg.sender?.image}
                                firstName={msg.sender?.firstName}
                                lastName={msg.sender?.lastName}
                                size={32}
                              />
                            )}
                          </div>

                          <div
                            className={cn(
                              "max-w-[65%] flex flex-col gap-1",
                              isAdmin ? "items-end" : "items-start"
                            )}
                          >
                            {showAvatar && (
                              <span className="text-[10px] text-gray-400 px-1">
                                {msg.sender?.firstName ?? (isAdmin ? "Admin" : "Unknown user")}
                              </span>
                            )}

                            {/* File attachment */}
                            {msg.file && (
                              <a
                                href={msg.file}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(
                                  "rounded-2xl overflow-hidden block",
                                  isAdmin ? "rounded-br-sm" : "rounded-bl-sm"
                                )}
                              >
                                {msg.file.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                  <img
                                    src={msg.file}
                                    alt="attachment"
                                    className="max-w-[240px] max-h-[200px] object-cover rounded-2xl"
                                  />
                                ) : (
                                  <div className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-xl text-xs text-gray-700">
                                    <FileText size={14} />
                                    View attachment
                                  </div>
                                )}
                              </a>
                            )}

                            {/* Text bubble */}
                            {msg.text && (
                              <div
                                className={cn(
                                  "px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm",
                                  isAdmin
                                    ? "bg-gradient-to-br from-[#00AAFF] to-[#0077CC] text-white rounded-br-sm"
                                    : "bg-white border border-gray-100 text-gray-800 rounded-bl-sm"
                                )}
                              >
                                {msg.text}
                              </div>
                            )}

                            {/* Timestamp + read receipt */}
                            <div
                              className={cn(
                                "flex items-center gap-1 text-[10px] text-gray-400 px-1",
                                isAdmin ? "flex-row-reverse" : "flex-row"
                              )}
                            >
                              <span>{formatFullTime(msg.createdAt)}</span>
                              {isAdmin && (
                                <CheckCheck
                                  size={12}
                                  className={msg.isRead ? "text-[#00AAFF]" : "text-gray-300"}
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}

                  {/* Typing indicator */}
                  {isUserTyping && <TypingIndicator />}

                  <div ref={messagesEndRef} />
                </div>

                {/* ── Composer ──────────────────────────────────────────────── */}
                <div className="px-4 py-3 border-t border-gray-100 bg-white flex-shrink-0">
                  {/* File attachment preview */}
                  {attachedFile && (
                    <div className="flex items-center gap-2 mb-2 p-2 bg-blue-50 rounded-xl border border-blue-100">
                      {filePreview ? (
                        <img
                          src={filePreview}
                          alt="preview"
                          className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <FileText size={16} className="text-[#00AAFF]" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-700 truncate">{attachedFile.name}</p>
                        <p className="text-[10px] text-gray-400">
                          {(attachedFile.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      <button
                        id="support-remove-attachment-btn"
                        onClick={clearAttachment}
                        className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}

                  <div className="flex items-end gap-2">
                    {/* Attach file */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="support-file-input"
                      accept="image/*,.pdf,.doc,.docx"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    <button
                      id="support-attach-btn"
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl text-gray-400 hover:text-[#00AAFF] hover:bg-blue-50 transition-all"
                      title="Attach file"
                    >
                      <Paperclip size={18} />
                    </button>

                    {/* Textarea */}
                    <textarea
                      id="support-message-input"
                      value={messageText}
                      onChange={(e) => {
                        setMessageText(e.target.value);
                        emitTyping();
                      }}
                      onKeyDown={handleKeyDown}
                      onBlur={emitStopTyping}
                      placeholder="Type a reply... (Enter to send, Shift+Enter for newline)"
                      rows={1}
                      className="flex-1 resize-none rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#00AAFF] transition-all max-h-28 overflow-y-auto"
                      style={{ minHeight: "40px" }}
                      onInput={(e) => {
                        const el = e.currentTarget;
                        el.style.height = "auto";
                        el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
                      }}
                    />

                    {/* Send button */}
                    <button
                      id="support-send-btn"
                      type="button"
                      onClick={handleSend}
                      disabled={isSending || (!messageText.trim() && !attachedFile)}
                      className={cn(
                        "flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl transition-all",
                        messageText.trim() || attachedFile
                          ? "bg-gradient-to-br from-[#00AAFF] to-[#0077CC] text-white shadow-md shadow-blue-200 hover:opacity-90 active:scale-95"
                          : "bg-gray-100 text-gray-400 cursor-not-allowed"
                      )}
                    >
                      {isSending ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <Send size={16} />
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* ── Empty state ──────────────────────────────────────────────── */
              <div className="flex flex-col items-center justify-center h-full text-center px-8">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center mb-5 shadow-sm">
                  <Headphones size={36} className="text-[#00AAFF]" />
                </div>
                <h2 className="text-lg font-semibold text-gray-700 mb-2">
                  Select a Conversation
                </h2>
                <p className="text-sm text-gray-400 max-w-xs leading-relaxed">
                  Choose a support session from the left to view the chat history and reply to users.
                </p>
                <div className="mt-6 flex items-center gap-4 text-xs text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Open
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    In Progress
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-400" />
                    Resolved
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-gray-300" />
                    Closed
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
