import { useState } from "react";
import { useNavigate } from "react-router";
import { 
  useGetAllCompetitionsQuery, 
  useDeleteCompetitionMutation,
  useGetLeaderboardQuery,
  useDeclareWinnerMutation
} from "@/redux/features/competition/competitionApi";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Edit2, Crown, Loader2, Search, Trophy, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const ManageCompetitions = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<string>("all");
  const [search, setSearch] = useState("");
  
  // Modal state for viewing specific leaderboard results
  const [leaderboardCompId, setLeaderboardCompId] = useState<string | null>(null);
  const [leaderboardCompTitle, setLeaderboardCompTitle] = useState<string>("");

  const queryStatus = status === "all" ? undefined : status;
  const { data, isLoading } = useGetAllCompetitionsQuery({ status: queryStatus });
  const [deleteComp] = useDeleteCompetitionMutation();

  const competitions = data?.data?.result ?? [];

  const handleEdit = (comp: any) => {
    // Navigate to active-competitions page and pass the competition data in location state
    navigate("/competitions", { state: { competition: comp } });
  };

  const handleDelete = (id: string) => {
    toast("Are you sure you want to delete this competition?", {
      description: "Deleting this will permanently remove all associated entries.",
      action: {
        label: "Delete",
        onClick: async () => {
          try {
            await toast.promise(deleteComp(id).unwrap(), {
              loading: "Deleting competition...",
              success: "Competition deleted successfully!",
              error: (err: any) => err?.data?.message || "Failed to delete competition."
            });
          } catch (err) {
            console.error(err);
          }
        }
      }
    });
  };

  // Filter local results if search is typed
  const filteredCompetitions = competitions.filter((c: any) => 
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.grandPrize.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black text-gray-800">Competitions Management</h1>
          <p className="text-sm text-gray-400 font-medium">Filter history and manage all competition records.</p>
        </div>
        <button 
          onClick={() => navigate("/competitions")}
          className="bg-[#00AAFF] hover:bg-[#0099EE] text-white rounded-xl font-bold h-11 px-6 active:scale-95 transition-all shadow-md shadow-blue-100"
        >
          Create New Competition
        </button>
      </header>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 mb-8 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 shadow-sm">
         <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
            {["all", "active", "upcoming", "ended"].map(t => (
              <button 
                key={t} 
                onClick={() => setStatus(t)} 
                className={cn(
                  "px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap", 
                  status === t ? "bg-[#00AAFF] text-white shadow-lg shadow-blue-100" : "text-gray-400 hover:bg-gray-50"
                )}
              >
                {t}
              </button>
            ))}
         </div>
         <div className="relative">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16}/>
           <input 
             value={search}
             onChange={(e) => setSearch(e.target.value)}
             placeholder="Search by title or prize..." 
             className="pl-10 h-10 border rounded-xl outline-none focus:ring-1 ring-blue-100 text-sm w-full md:w-64" 
           />
         </div>
      </div>

      {/* Competitions Table */}
      <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-sm min-h-[500px]">
        <Table>
          <TableHeader className="bg-[#EBF5FF]">
            <TableRow className="border-none">
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Banner</TableHead>
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Title</TableHead>
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Grand Prize</TableHead>
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Dates (Start/End)</TableHead>
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Status</TableHead>
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-20">
                  <Loader2 className="animate-spin inline mr-2 text-[#00AAFF]"/>
                  <span className="font-bold text-gray-400">Loading competitions...</span>
                </TableCell>
              </TableRow>
            ) : filteredCompetitions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-20 font-bold text-gray-300 italic">
                  No competitions found.
                </TableCell>
              </TableRow>
            ) : (
              filteredCompetitions.map((c: any) => (
                <TableRow key={c._id} className="hover:bg-blue-50/20 transition-all group">
                  <TableCell className="px-6 py-4">
                    <div className="w-16 h-10 rounded-lg overflow-hidden border border-gray-100 bg-gray-50">
                      <img src={c.image} className="w-full h-full object-cover" alt="Banner" />
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <p className="text-sm font-black text-gray-800">{c.title}</p>
                    <p className="text-[10px] font-medium text-gray-400 line-clamp-1 max-w-[200px]">{c.description || "No description"}</p>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <span className="text-xs font-black text-[#00AAFF] flex items-center gap-1.5">
                      <Crown size={12}/> {c.grandPrize}
                    </span>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="text-xs font-bold text-gray-600">
                      <div>S: {c.startDate ? c.startDate.slice(0, 10) : "N/A"}</div>
                      <div className="text-[10px] text-gray-400">E: {c.endDate ? c.endDate.slice(0, 10) : "N/A"}</div>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase border",
                      c.status === "active" ? "bg-green-50 border-green-100 text-green-500" :
                      c.status === "upcoming" ? "bg-blue-50 border-blue-100 text-blue-500" :
                      "bg-gray-50 border-gray-100 text-gray-400"
                    )}>
                      {c.status}
                    </span>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex justify-center items-center gap-2">
                      <button 
                        onClick={() => {
                          setLeaderboardCompId(c._id);
                          setLeaderboardCompTitle(c.title);
                        }}
                        className="px-3 h-8 bg-blue-50 hover:bg-[#00AAFF] text-[#00AAFF] hover:text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                        title="View Leaderboard"
                      >
                        <Trophy size={12}/> Results
                      </button>
                      <button 
                        onClick={() => handleEdit(c)} 
                        className="p-2 bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-700 rounded-lg transition-all shadow-sm"
                        title="Edit Competition"
                      >
                        <Edit2 size={14}/>
                      </button>
                      <button 
                        onClick={() => handleDelete(c._id)} 
                        className="p-2 bg-red-50 hover:bg-red-500 text-red-400 hover:text-white rounded-lg transition-all shadow-sm"
                        title="Delete Competition"
                      >
                        <Trash2 size={14}/>
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Leaderboard Results Overlay Modal */}
      {leaderboardCompId && (
        <LeaderboardModal 
          compId={leaderboardCompId} 
          compTitle={leaderboardCompTitle} 
          onClose={() => {
            setLeaderboardCompId(null);
            setLeaderboardCompTitle("");
          }} 
        />
      )}
    </div>
  );
};

// Helper Subcomponent for Leaderboard Modal
const LeaderboardModal = ({ compId, compTitle, onClose }: { compId: string; compTitle: string; onClose: () => void }) => {
  const { data: leaderboardData, isFetching: leaderLoading } = useGetLeaderboardQuery(compId);
  const [declareWinner, { isLoading: isDeclaring }] = useDeclareWinnerMutation();

  const entries = leaderboardData?.data ?? [];

  const handleWinner = async (entryId: string) => {
    try {
      await toast.promise(declareWinner(entryId).unwrap(), {
        loading: "Declaring competition winner...",
        success: "Winner declared successfully and points awarded!",
        error: (err: any) => err?.data?.message || err?.data?.errorSources?.[0]?.message || err?.message || "Failed to declare winner."
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      {/* Background Overlay */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300" 
        onClick={onClose} 
      />

      {/* Modal Dialog */}
      <div className="relative bg-white w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-300 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#00AAFF] p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 rounded-xl"><Trophy size={20} /></div>
            <div>
              <h3 className="text-lg font-black italic tracking-tight">Leaderboard Results</h3>
              <p className="text-xs text-blue-50 font-bold opacity-80">{compTitle}</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1 custom-scrollbar min-h-[300px]">
          {leaderLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <Loader2 className="animate-spin mb-2 text-[#00AAFF]" size={36} />
              <span className="font-bold">Fetching leaderboard...</span>
            </div>
          ) : entries.length === 0 ? (
            <div className="text-center py-20 text-gray-300 italic font-bold">
              No entries found for this competition.
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((entry: any, i: number) => {
                const userName = entry.user?.fullName || 
                  ((entry.user?.firstName || entry.user?.lastName) 
                    ? `${entry.user.firstName || ""} ${entry.user.lastName || ""}`.trim() 
                    : "Unknown User");
                
                const userInitial = (entry.user?.fullName?.[0] || entry.user?.firstName?.[0] || "U").toUpperCase();
                const memberNo = entry.user?.memberNumber;

                return (
                  <div 
                    key={entry._id} 
                    className={cn(
                      "p-4 rounded-2xl border flex items-center justify-between transition-all bg-white",
                      entry.isWinner ? "border-green-300 bg-green-50/20" : "border-gray-100 hover:border-blue-100"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <span className={cn("text-base font-black italic w-6 text-center", i === 0 ? "text-yellow-500" : "text-gray-300")}>
                        #{i + 1}
                      </span>
                      <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center font-black text-[#00AAFF] text-base uppercase">
                        {userInitial}
                      </div>
                      <div>
                        <p className="text-sm font-black text-gray-800">
                          {userName}
                          {memberNo && <span className="text-[9px] text-gray-400 font-bold ml-2">#{memberNo}</span>}
                        </p>
                        <p className="text-xs font-bold text-[#00AAFF]">{entry.designName}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-lg font-black text-gray-800">{entry.heartCount}</p>
                        <p className="text-[9px] font-black text-gray-400 uppercase">Hearts</p>
                      </div>

                      {entry.isWinner ? (
                        <div className="bg-green-500 text-white px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-1 shadow-sm">
                          <Crown size={12}/> Winner
                        </div>
                      ) : (
                        <button 
                          disabled={isDeclaring}
                          onClick={() => handleWinner(entry._id)} 
                          className="bg-[#00D289] hover:bg-[#00B574] disabled:opacity-50 text-white h-9 px-4 rounded-lg font-black text-xs uppercase tracking-wider transition-all"
                        >
                          Declare Winner
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
          <button 
            onClick={onClose} 
            className="bg-[#00AAFF] hover:bg-[#0099EE] text-white px-8 h-10 rounded-xl font-bold text-xs uppercase tracking-widest"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageCompetitions;
