import { useState } from "react";
import {
  useGetAllRidesQuery,
  useGetLeaderboardsQuery,
  useSetBikeOfTheWeekMutation,
} from "@/redux/features/ride/rideApi";
import type { TLeaderboardEntry, TRide } from "@/redux/features/ride/rideApi";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Crown, Flame, Star, Trophy, Award, Medal, Bike, ChevronLeft, ChevronRight, Calendar, RotateCcw, Eye, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

/* ─── Helpers ─────────────────────────────────────────────────── */
const getDisplayName = (user?: { fullName?: string; firstName?: string; lastName?: string } | null) => {
  if (!user) return "Unknown Rider";
  if (user.fullName) return user.fullName;
  const combined = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
  return combined || "Unknown Rider";
};

const getInitial = (user?: { fullName?: string; firstName?: string } | null) => {
  if (!user) return "?";
  return (user.firstName || user.fullName || "?")[0].toUpperCase();
};

/** Safely extracts rides array from any API payload structure */
const extractRides = (dataObj: any): any[] => {
  if (!dataObj) return [];
  if (Array.isArray(dataObj)) return dataObj;
  if (Array.isArray(dataObj.result)) return dataObj.result;
  if (Array.isArray(dataObj.data)) return dataObj.data;
  if (Array.isArray(dataObj.data?.result)) return dataObj.data.result;
  if (Array.isArray(dataObj.data?.data)) return dataObj.data.data;
  return [];
};

/** Returns e.g. "June Week 3" from an ISO date string */
const getWeekLabel = (dateStr?: string): string => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  const month = d.toLocaleString("en-US", { month: "long" });
  const day = d.getDate();
  const week = Math.ceil(day / 7);
  return `${month} Week ${week}`;
};

/* ─── Sub-components ──────────────────────────────────────────── */
const Avatar = ({ src, initial, size = "md" }: { src?: string; initial: string; size?: "sm" | "md" | "lg" | "xl" }) => {
  const sizes = { sm: "w-9 h-9 text-sm", md: "w-12 h-12 text-base", lg: "w-16 h-16 text-xl", xl: "w-24 h-24 text-3xl" };
  return (
    <div className={cn("rounded-full bg-gradient-to-br from-[#00AAFF] to-blue-700 flex items-center justify-center font-black text-white overflow-hidden border-2 border-white shadow-md flex-shrink-0", sizes[size])}>
      {src ? <img src={src} alt="" className="w-full h-full object-cover" /> : initial}
    </div>
  );
};

const RankBadge = ({ rank }: { rank: number }) => {
  if (rank === 1) return <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center shadow-md shadow-yellow-200"><Crown size={16} className="text-white" /></div>;
  if (rank === 2) return <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center"><Award size={16} className="text-white" /></div>;
  if (rank === 3) return <div className="w-8 h-8 rounded-full bg-amber-600 flex items-center justify-center"><Medal size={16} className="text-white" /></div>;
  return <span className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-black text-gray-500">{rank}</span>;
};

const podiumGradients: Record<number, string> = {
  1: "from-yellow-400 to-orange-400",
  2: "from-slate-300 to-gray-400",
  3: "from-amber-500 to-orange-600",
};

/* ─── Bike Image Modal Component ──────────────────────────────── */
const BikeImageModal = ({
  ride,
  onClose,
}: {
  ride: TRide | TLeaderboardEntry | null;
  onClose: () => void;
}) => {
  if (!ride) return null;
  const imageUrl = ride.image || ride.images?.[0];
  const displayName = getDisplayName(ride.user);

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose} />
      <div className="relative bg-white w-full max-w-xl rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-[#EBF5FF]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#00AAFF] text-white rounded-2xl">
              <Bike size={20} />
            </div>
            <div>
              <h3 className="font-black text-gray-900 leading-tight text-base">{ride.bikeModel || "Bike Submission"}</h3>
              <p className="text-xs font-bold text-gray-500 mt-0.5">
                Submitted by <span className="text-[#00AAFF]">{displayName}</span> {ride.user?.memberNumber ? `(#${ride.user.memberNumber})` : ""}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-white rounded-full transition-all border border-gray-200/50 shadow-sm"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col items-center overflow-y-auto">
          {imageUrl ? (
            <div className="w-full max-h-[55vh] rounded-2xl overflow-hidden bg-gray-900 border border-gray-200 shadow-inner flex items-center justify-center">
              <img src={imageUrl} alt={ride.bikeModel} className="w-full h-full object-contain max-h-[55vh]" />
            </div>
          ) : (
            <div className="w-full py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400">
              <Bike size={48} className="mb-2 opacity-40 text-[#00AAFF]" />
              <p className="font-bold text-sm">No bike image available</p>
            </div>
          )}

          {ride.description && (
            <div className="w-full mt-4 bg-gray-50 border border-gray-100 rounded-2xl p-4">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1">Description</p>
              <p className="text-xs text-gray-700 font-medium">{ride.description}</p>
            </div>
          )}

          {/* Stats Bar */}
          <div className="flex items-center justify-between w-full mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-orange-50 text-orange-600 px-3 py-1.5 rounded-xl border border-orange-100">
                <Flame size={14} className="text-orange-500" />
                <span className="text-xs font-black">{ride.flameCount ?? 0} Flames</span>
              </div>
              <div className="flex items-center gap-1.5 bg-yellow-50 text-yellow-600 px-3 py-1.5 rounded-xl border border-yellow-100">
                <Star size={14} className="text-yellow-500 fill-yellow-400" />
                <span className="text-xs font-black">{(ride.averageRating ?? 0).toFixed(1)} Rating</span>
              </div>
            </div>

            {(ride.isBikeOfTheWeek || ride.isBikeOfWeek) && (
              <span className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                🏆 Bike of the Week
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Leaderboard Card with Declare Winner ─────────────────────── */
const TopCard = ({
  entry,
  rank,
  onDeclare,
  isDeclaring,
  onViewBike,
}: {
  entry: TLeaderboardEntry;
  rank: number;
  onDeclare: (entry: TLeaderboardEntry) => void;
  isDeclaring: boolean;
  onViewBike: (entry: TLeaderboardEntry) => void;
}) => {
  const isFirst = rank === 1;
  const isWinner = Boolean(entry.isBikeOfTheWeek || entry.isBikeOfWeek);
  const displayName = getDisplayName(entry.user);
  const initial = getInitial(entry.user);

  return (
    <div className={cn("relative rounded-[28px] overflow-hidden flex flex-col items-center text-center p-6 bg-white border border-gray-100 transition-transform hover:-translate-y-1",
      isWinner ? "shadow-2xl shadow-yellow-100 ring-2 ring-yellow-300/80 bg-gradient-to-b from-amber-50/30 to-white" : isFirst ? "shadow-2xl shadow-yellow-100 ring-2 ring-yellow-200/60" : "shadow-lg")}>
      {/* Winner badge */}
      {isWinner ? (
        <div className="mb-3">
          <div className={cn("bg-gradient-to-r text-white text-[10px] font-black uppercase tracking-widest px-4 py-1 rounded-full shadow-md", podiumGradients[1])}>
            🏆 Bike of the Week
          </div>
        </div>
      ) : isFirst ? (
        <div className={cn("bg-gradient-to-r text-white text-[10px] font-black uppercase tracking-widest px-4 py-1 rounded-full shadow-md mb-3", podiumGradients[1])}>
          🥇 Top Ranked
        </div>
      ) : null}

      {/* Avatar + rank badge */}
      <div className="relative mb-3">
        <Avatar src={entry.user?.image} initial={initial} size={isFirst ? "xl" : "lg"} />
        <div className="absolute -bottom-2 -right-2"><RankBadge rank={rank} /></div>
      </div>

      <p className={cn("font-black text-gray-900 leading-tight mt-2", isFirst ? "text-lg" : "text-sm")}>{displayName}</p>
      {entry.user?.memberNumber && (
        <p className="text-[10px] font-bold text-[#00AAFF] uppercase tracking-wider mt-0.5">#{entry.user.memberNumber}</p>
      )}

      <div className="bg-gray-50 border border-gray-100 rounded-2xl px-4 py-2 w-full mt-3">
        <p className={cn("font-black text-gray-700 truncate", isFirst ? "text-sm" : "text-xs")}>{entry.bikeModel || "—"}</p>
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Bike Model</p>
      </div>

      <div className="flex gap-3 w-full mt-3">
        <div className="flex-1 bg-orange-50 border border-orange-100 rounded-xl p-2 flex flex-col items-center">
          <div className="flex items-center gap-1"><Flame size={12} className="text-orange-500" /><span className="text-sm font-black text-orange-600">{entry.flameCount ?? 0}</span></div>
          <p className="text-[9px] font-bold text-orange-300 uppercase tracking-wider">Flames</p>
        </div>
        <div className="flex-1 bg-yellow-50 border border-yellow-100 rounded-xl p-2 flex flex-col items-center">
          <div className="flex items-center gap-1"><Star size={12} className="text-yellow-500 fill-yellow-400" /><span className="text-sm font-black text-yellow-600">{(entry.averageRating ?? 0).toFixed(1)}</span></div>
          <p className="text-[9px] font-bold text-yellow-300 uppercase tracking-wider">Rating</p>
        </div>
      </div>

      {/* View Bike Image Button */}
      <button
        onClick={() => onViewBike(entry)}
        className="mt-3 w-full h-9 rounded-xl text-xs font-bold bg-[#EBF5FF] hover:bg-blue-100 text-[#00AAFF] flex items-center justify-center gap-1.5 transition-all active:scale-95 border border-blue-100"
      >
        <Eye size={13} /> View Bike Image
      </button>

      {/* Declare Winner — only on leaderboard cards */}
      <button
        onClick={() => onDeclare(entry)}
        disabled={isWinner || isDeclaring}
        className={cn(
          "mt-2 w-full h-9 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all",
          isWinner || isDeclaring
            ? "bg-amber-100 text-amber-700 font-black cursor-not-allowed border border-amber-200"
            : "bg-[#00AAFF] hover:bg-[#0099EE] text-white shadow-md shadow-blue-100 active:scale-95"
        )}
      >
        {isDeclaring ? <Loader2 size={12} className="animate-spin" /> : <Trophy size={12} />}
        {isWinner ? "🏆 Current Winner" : "Declare Winner"}
      </button>
    </div>
  );
};

/* ─── Main Page ───────────────────────────────────────────────── */
const RateMyRide = () => {
  const [page, setPage] = useState(1);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [selectedBikeRide, setSelectedBikeRide] = useState<TRide | TLeaderboardEntry | null>(null);
  const limit = 8;

  const dateParams = startDate && endDate ? { startDate, endDate } : undefined;

  const { data: leaderboardData, isLoading: leaderboardLoading } = useGetLeaderboardsQuery(dateParams);
  const { data: ridesData, isLoading: ridesLoading } = useGetAllRidesQuery({ page, limit, ...dateParams });
  const [setBikeOfTheWeek, { isLoading: isDeclaring }] = useSetBikeOfTheWeekMutation();

  const leaderboard: TLeaderboardEntry[] = extractRides(leaderboardData?.data);
  const rides: TRide[] = extractRides(ridesData?.data);
  const meta = !Array.isArray(ridesData?.data) ? ridesData?.data?.meta : undefined;

  const handleSetCurrentWeek = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const distanceToMonday = (dayOfWeek + 6) % 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - distanceToMonday);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    setStartDate(monday.toISOString().split("T")[0]);
    setEndDate(sunday.toISOString().split("T")[0]);
    setPage(1);
  };

  const handleClearFilter = () => {
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const handleDeclare = (entry: TLeaderboardEntry | TRide) => {
    toast.promise(setBikeOfTheWeek(entry._id).unwrap(), {
      loading: `Declaring "${entry.bikeModel}" as Bike of the Week...`,
      // Use exact message from backend on success
      success: (res: any) => res?.message || `🏆 "${entry.bikeModel}" is now Bike of the Week!`,
      error: (err: any) => err?.data?.message || "Failed to set Bike of the Week",
    });
  };

  return (
    <div className="pb-10 animate-in fade-in duration-500">
      {/* Bike Image Modal */}
      <BikeImageModal ride={selectedBikeRide} onClose={() => setSelectedBikeRide(null)} />

      <header className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2.5 bg-[#EBF5FF] rounded-2xl text-[#00AAFF]"><Bike size={22} /></div>
          <div>
            <h1 className="text-[28px] font-black text-gray-900 tracking-tight leading-none">Rate My Ride</h1>
            <p className="text-sm text-gray-400 font-medium mt-0.5">Leaderboard rankings and community bike submissions.</p>
          </div>
        </div>
      </header>

      {/* ── Filter Bar ── */}
      <div className="bg-white rounded-[28px] border border-gray-100 p-5 mb-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 text-[#00AAFF] rounded-2xl">
              <Calendar size={20} />
            </div>
            <div>
              <h2 className="text-sm font-black text-gray-900 flex items-center gap-2">
                Date Range Filter
                {startDate && endDate ? (
                  <span className="text-[10px] bg-blue-100 text-[#00AAFF] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    Week / Date Filtered
                  </span>
                ) : (
                  <span className="text-[10px] bg-gray-100 text-gray-500 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    All-Time Data (Default)
                  </span>
                )}
              </h2>
              <p className="text-xs text-gray-400 font-medium">
                {startDate && endDate
                  ? `Showing submissions and leaderboard from ${startDate} to ${endDate}`
                  : "Viewing all-time leaderboard and submissions. Select start and end dates to filter."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Quick Presets */}
            <button
              type="button"
              onClick={handleSetCurrentWeek}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-50 text-[#00AAFF] hover:bg-blue-100 transition-all"
            >
              This Week
            </button>

            {/* Start Date */}
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200/80 rounded-xl px-3 py-1.5">
              <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider">From:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent text-xs font-bold text-gray-800 focus:outline-none cursor-pointer"
              />
            </div>

            {/* End Date */}
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200/80 rounded-xl px-3 py-1.5">
              <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider">To:</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent text-xs font-bold text-gray-800 focus:outline-none cursor-pointer"
              />
            </div>

            {/* Clear Filter Button */}
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={handleClearFilter}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all"
              >
                <RotateCcw size={14} /> Clear Filter
              </button>
            )}
          </div>
        </div>
      </div>

      <section className="mb-10">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Trophy size={18} className="text-yellow-500" />
            <h2 className="text-base font-black text-gray-800 uppercase tracking-widest">Leaderboard</h2>
          </div>
          {leaderboard.length > 0 && (
            <span className="text-xs font-bold text-gray-400 bg-white border border-gray-100 rounded-xl px-3 py-1.5 shadow-sm">
              {leaderboard.length} riders
            </span>
          )}
        </div>
        {leaderboardLoading ? (
          <div className="flex items-center justify-center py-20 bg-white rounded-[32px] border border-gray-100">
            <Loader2 className="animate-spin text-[#00AAFF] mr-3" size={24} />
            <span className="font-bold text-gray-400">Loading leaderboard...</span>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="flex items-center justify-center py-20 bg-white rounded-[32px] border border-gray-100">
            <p className="font-bold text-gray-300 italic">No leaderboard data yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {leaderboard.map((entry, index) => (
              <TopCard
                key={entry._id}
                entry={entry}
                rank={index + 1}
                onDeclare={handleDeclare}
                isDeclaring={isDeclaring}
                onViewBike={setSelectedBikeRide}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── All Rides Table (with View Bike Image button) ── */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Flame size={18} className="text-orange-500" />
            <h2 className="text-base font-black text-gray-800 uppercase tracking-widest">All Ride Submissions</h2>
          </div>
          {meta && <span className="text-xs font-bold text-gray-400 bg-white border border-gray-100 rounded-xl px-3 py-1.5 shadow-sm">{meta.total} total rides</span>}
        </div>

        <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-sm">
          <Table>
            <TableHeader className="bg-[#EBF5FF]">
              <TableRow className="border-none">
                <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Rider</TableHead>
                <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Member #</TableHead>
                <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Bike Model</TableHead>
                <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest text-center">🔥 Flames</TableHead>
                <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest text-center">⭐ Rating</TableHead>
                <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest text-center">Status</TableHead>
                <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest text-center">Bike Image</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ridesLoading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-20"><Loader2 className="animate-spin inline mr-2 text-[#00AAFF]" size={22} /><span className="font-bold text-gray-400">Loading rides...</span></TableCell></TableRow>
              ) : rides.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-20 font-bold text-gray-300 italic">No ride submissions found.</TableCell></TableRow>
              ) : rides.map((ride) => {
                const displayName = getDisplayName(ride.user);
                const initial = getInitial(ride.user);
                const weekLabel = getWeekLabel(ride.updatedAt);
                return (
                  <TableRow key={ride._id} className="hover:bg-blue-50/10 transition-all">
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar src={ride.user?.image} initial={initial} size="sm" />
                        <div>
                          <p className="text-sm font-black text-gray-800 leading-none mb-0.5">{displayName}</p>
                          <p className="text-[10px] font-medium text-gray-400">{ride.user?.email || "—"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <span className="text-xs font-bold text-[#00AAFF] bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                        {ride.user?.memberNumber ? `#${ride.user.memberNumber}` : "—"}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-4"><span className="text-sm font-bold text-gray-700">{ride.bikeModel || "—"}</span></TableCell>
                    <TableCell className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1.5"><Flame size={14} className="text-orange-400" /><span className="font-black text-orange-500 text-sm">{ride.flameCount ?? 0}</span></div>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1.5"><Star size={14} className="text-yellow-400 fill-yellow-400" /><span className="font-black text-yellow-600 text-sm">{(ride.averageRating ?? 0).toFixed(1)}</span></div>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-center">
                      {(ride.isBikeOfTheWeek || ride.isBikeOfWeek) ? (
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="inline-flex items-center gap-1 bg-yellow-50 border border-yellow-200 text-yellow-600 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider">
                            <Crown size={10} /> Winner
                          </span>
                          {weekLabel && <span className="text-[9px] font-bold text-gray-400">{weekLabel}</span>}
                        </div>
                      ) : (
                        <span className="inline-flex items-center bg-gray-50 border border-gray-100 text-gray-400 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider">Active</span>
                      )}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-center">
                      <button
                        onClick={() => setSelectedBikeRide(ride)}
                        className="inline-flex items-center gap-1.5 bg-[#EBF5FF] hover:bg-blue-100 text-[#00AAFF] font-bold text-xs px-3 py-1.5 rounded-xl transition-all border border-blue-100 shadow-sm active:scale-95"
                      >
                        <Eye size={13} /> View Bike
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {meta && meta.totalPage > 1 && (
          <div className="mt-5 flex justify-between items-center bg-white px-6 py-4 rounded-2xl border border-gray-100 shadow-sm">
            <p className="text-xs font-bold text-gray-400">Showing <span className="text-gray-700">{(page - 1) * limit + 1}–{Math.min(page * limit, meta.total)}</span> of <span className="text-gray-700">{meta.total}</span> rides</p>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="w-9 h-9 flex items-center justify-center rounded-xl border text-gray-500 disabled:opacity-40 hover:bg-gray-50 transition-all"><ChevronLeft size={16} /></button>
              {Array.from({ length: meta.totalPage }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)} className={cn("w-9 h-9 rounded-xl text-xs font-black transition-all", p === page ? "bg-[#00AAFF] text-white shadow-md shadow-blue-100" : "border text-gray-500 hover:bg-gray-50")}>{p}</button>
              ))}
              <button disabled={page >= meta.totalPage} onClick={() => setPage((p) => p + 1)} className="w-9 h-9 flex items-center justify-center rounded-xl border text-gray-500 disabled:opacity-40 hover:bg-gray-50 transition-all"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default RateMyRide;
