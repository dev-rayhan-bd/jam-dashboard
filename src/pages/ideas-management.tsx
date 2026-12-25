import { useState, useRef, useEffect } from "react";
import {
  useGetAllIdeasQuery,
  useGetIdeaCategoriesQuery,
  useUpdateIdeaStatusMutation,
} from "@/redux/features/idea/ideaApi";
import type { TIdea } from "@/redux/features/idea/ideaApi";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Search, Lightbulb, X, Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type TStatus = "pending" | "active" | "rejected";

const getDisplayName = (user?: { fullName?: string; firstName?: string; lastName?: string } | null) => {
  if (!user) return "Unknown";
  if (user.fullName) return user.fullName;
  const combined = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
  return combined || "Unknown";
};

const getInitial = (user?: { fullName?: string; firstName?: string } | null): string => {
  if (!user) return "?";
  return (user.firstName || user.fullName || "?")[0].toUpperCase();
};

const TABS: { label: string; value: TStatus }[] = [
  { label: "Pending", value: "pending" },
  { label: "Active", value: "active" },
  { label: "Rejected", value: "rejected" },
];

const StatusBadge = ({ status }: { status: TStatus }) => {
  const map: Record<TStatus, string> = {
    pending: "bg-blue-50 text-[#00AAFF] border-blue-100",
    active: "bg-green-50 text-green-600 border-green-100",
    rejected: "bg-red-50 text-red-500 border-red-100",
  };
  return (
    <span className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border", map[status])}>
      {status}
    </span>
  );
};

const Avatar = ({ src, initial }: { src?: string; initial: string }) => (
  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00AAFF] to-blue-700 flex items-center justify-center font-black text-white overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
    {src ? <img src={src} alt="" className="w-full h-full object-cover" /> : initial}
  </div>
);

/* ─── Idea Detail Modal ──────────────────────────────────────── */
const IdeaModal = ({
  idea,
  onClose,
  onApprove,
  onReject,
  isLoading,
}: {
  idea: TIdea;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  isLoading: boolean;
}) => (
  <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose} />
    <div className="relative bg-white w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
      {/* Modal Header */}
      <div className="bg-[#00AAFF] p-6 text-white flex justify-between items-start flex-shrink-0">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-white/20 rounded-xl flex-shrink-0"><Lightbulb size={18} /></div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/70 mb-0.5">Idea Submission</p>
            <h3 className="text-lg font-black leading-tight pr-4">{idea.title}</h3>
          </div>
        </div>
        <button onClick={onClose} className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-all flex-shrink-0"><X size={16} /></button>
      </div>

      {/* Modal Body */}
      <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
        {/* User Info */}
        <div className="flex items-center gap-4 bg-[#F0F8FF] rounded-2xl p-4 mb-6 border border-blue-50">
          <Avatar src={idea.user?.image} initial={getInitial(idea.user)} />
          <div className="flex-1 min-w-0">
            <p className="font-black text-gray-900 text-sm leading-none mb-1">{getDisplayName(idea.user)}</p>
            {idea.user?.memberNumber && <p className="text-[10px] font-bold text-[#00AAFF] uppercase tracking-wider">Member #{idea.user.memberNumber}</p>}
            {idea.user?.email && <p className="text-[10px] text-gray-400 mt-0.5">{idea.user.email}</p>}
          </div>
          <StatusBadge status={idea.status} />
        </div>

        {/* Category */}
        <div className="flex items-center gap-3 mb-4">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Category</span>
          <span className="px-3 py-1.5 bg-gray-50 rounded-lg text-xs font-black text-gray-600 border border-gray-100 uppercase tracking-wider">{idea.category}</span>
          <span className="ml-auto text-[10px] font-medium text-gray-400">
            {idea.createdAt ? new Date(idea.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—"}
          </span>
        </div>

        {/* Description */}
        <div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Full Description</p>
          <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 text-sm text-gray-600 leading-relaxed italic">
            "{idea.description || "No description provided."}"
          </div>
        </div>
      </div>

      {/* Modal Footer — Actions */}
      {(idea.status === "pending" || idea.status === "active") && (
        <div className="p-6 border-t border-gray-100 flex gap-3 flex-shrink-0">
          {idea.status === "pending" && (
            <button
              onClick={() => onApprove(idea._id)}
              disabled={isLoading}
              className="flex-1 h-11 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md shadow-green-100 active:scale-95"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Approve
            </button>
          )}
          <button
            onClick={() => onReject(idea._id)}
            disabled={isLoading}
            className="flex-1 h-11 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md shadow-red-100 active:scale-95"
          >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />} Reject
          </button>
        </div>
      )}
    </div>
  </div>
);

/* ─── Main Page ───────────────────────────────────────────────── */
const IdeasManagement = () => {
  const [activeTab, setActiveTab] = useState<TStatus>("pending");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [page, setPage] = useState(1);
  const limit = 10;
  const [selectedIdea, setSelectedIdea] = useState<TIdea | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: ideasData, isLoading: ideasLoading } = useGetAllIdeasQuery({
    page,
    limit,
    search: search || undefined,
    status: activeTab,
  });
  const { data: categoriesData } = useGetIdeaCategoriesQuery();
  const [updateIdeaStatus, { isLoading: isUpdating }] = useUpdateIdeaStatusMutation();

  const ideas: TIdea[] = ideasData?.data?.result ?? [];
  const meta = ideasData?.data?.meta;
  const categories = ["All", ...(categoriesData?.data ?? [])];

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleStatusUpdate = async (id: string, status: "active" | "rejected") => {
    toast.promise(updateIdeaStatus({ id, status }).unwrap(), {
      loading: `${status === "active" ? "Approving" : "Rejecting"} idea...`,
      success: (res: any) => res?.message || `Idea ${status === "active" ? "approved" : "rejected"} successfully!`,
      error: (err: any) => err?.data?.message || `Failed to ${status === "active" ? "approve" : "reject"} idea`,
    });
    setSelectedIdea(null);
  };

  const filteredIdeas = selectedCategory === "All"
    ? ideas
    : ideas.filter((idea) => idea.category === selectedCategory);

  return (
    <div className="pb-10 animate-in fade-in duration-500">
      {/* Header */}
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2.5 bg-[#EBF5FF] rounded-2xl text-[#00AAFF]"><Lightbulb size={22} /></div>
          <div>
            <h1 className="text-[28px] font-black text-gray-900 tracking-tight leading-none">Idea Management</h1>
            <p className="text-sm text-gray-400 font-medium mt-0.5">Review, approve and manage community ideas.</p>
          </div>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 mb-6 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 shadow-sm">
        {/* Category Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="h-11 px-5 border border-gray-200 rounded-xl flex items-center justify-between gap-3 bg-white font-bold text-xs uppercase tracking-wider text-gray-700 hover:bg-gray-50 transition-all focus:ring-4 focus:ring-blue-100 min-w-[200px] shadow-sm"
          >
            <span>{selectedCategory === "All" ? "All Categories" : selectedCategory}</span>
            <ChevronDown size={14} className={cn("text-gray-400 transition-transform duration-200", isDropdownOpen && "rotate-180")} />
          </button>
          {isDropdownOpen && (
            <div className="absolute left-0 mt-2 w-56 bg-white border border-gray-100 rounded-2xl shadow-xl z-[110] p-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="max-h-48 overflow-y-auto space-y-0.5 custom-scrollbar">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => { setSelectedCategory(cat); setPage(1); setIsDropdownOpen(false); }}
                    className={cn("w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-between",
                      selectedCategory === cat ? "bg-[#00AAFF] text-white" : "text-gray-600 hover:bg-gray-50")}
                  >
                    <span>{cat === "All" ? "All Categories" : cat}</span>
                    {selectedCategory === cat && <Check size={12} />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search idea title..."
            className="pl-10 h-11 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-100 font-bold text-gray-700 w-full md:w-64 text-sm"
          />
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 mb-6">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => { setActiveTab(tab.value); setPage(1); }}
            className={cn(
              "h-10 px-5 rounded-xl text-xs font-black uppercase tracking-wider transition-all",
              activeTab === tab.value
                ? "bg-[#00AAFF] text-white shadow-md shadow-blue-100"
                : "bg-white border border-gray-200 text-gray-500 hover:bg-gray-50"
            )}
          >
            {tab.label}
            {activeTab === tab.value && meta && (
              <span className="ml-2 bg-white/20 text-white text-[10px] font-black px-2 py-0.5 rounded-full">{meta.total}</span>
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-[#EBF5FF]">
            <TableRow className="border-none">
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Member</TableHead>
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Idea Title</TableHead>
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Category</TableHead>
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Date</TableHead>
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ideasLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-20"><Loader2 className="animate-spin inline mr-2 text-[#00AAFF]" size={22} /><span className="font-bold text-gray-400">Loading ideas...</span></TableCell></TableRow>
            ) : filteredIdeas.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-20 font-bold text-gray-300 italic">No {activeTab} ideas found.</TableCell></TableRow>
            ) : filteredIdeas.map((idea) => (
              <TableRow key={idea._id} className="hover:bg-blue-50/10 transition-all">
                <TableCell className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar src={idea.user?.image} initial={getInitial(idea.user)} />
                    <div>
                      <p className="text-sm font-black text-gray-800 leading-none mb-0.5">{getDisplayName(idea.user)}</p>
                      {idea.user?.memberNumber && <p className="text-[10px] font-bold text-[#00AAFF]">#{idea.user.memberNumber}</p>}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-4">
                  <button
                    onClick={() => setSelectedIdea(idea)}
                    className="text-sm font-black text-gray-800 hover:text-[#00AAFF] transition-colors text-left underline decoration-dashed underline-offset-2 hover:decoration-solid max-w-[220px] truncate block"
                    title={idea.title}
                  >
                    {idea.title}
                  </button>
                </TableCell>
                <TableCell className="px-6 py-4">
                  <span className="px-3 py-1.5 bg-gray-50 rounded-lg text-[10px] font-black text-gray-500 border border-gray-100 uppercase tracking-wider">{idea.category}</span>
                </TableCell>
                <TableCell className="px-6 py-4 text-xs font-medium text-gray-400">
                  {idea.createdAt ? new Date(idea.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                </TableCell>
                <TableCell className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    {idea.status === "pending" && (
                      <button
                        onClick={() => handleStatusUpdate(idea._id, "active")}
                        disabled={isUpdating}
                        className="h-8 px-3 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-all active:scale-95"
                      >
                        <Check size={12} /> Approve
                      </button>
                    )}
                    {(idea.status === "pending" || idea.status === "active") && (
                      <button
                        onClick={() => handleStatusUpdate(idea._id, "rejected")}
                        disabled={isUpdating}
                        className="h-8 px-3 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-all active:scale-95"
                      >
                        <X size={12} /> Reject
                      </button>
                    )}
                    {idea.status === "rejected" && (
                      <span className="text-[10px] font-bold text-gray-300 italic">No actions</span>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {meta && meta.totalPage > 1 && (
        <div className="mt-5 flex justify-between items-center bg-white px-6 py-4 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400">Showing <span className="text-gray-700">{(page - 1) * limit + 1}–{Math.min(page * limit, meta.total)}</span> of <span className="text-gray-700">{meta.total}</span> ideas</p>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="w-9 h-9 flex items-center justify-center rounded-xl border text-gray-500 disabled:opacity-40 hover:bg-gray-50 transition-all"><ChevronLeft size={16} /></button>
            {Array.from({ length: meta.totalPage }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)} className={cn("w-9 h-9 rounded-xl text-xs font-black transition-all", p === page ? "bg-[#00AAFF] text-white shadow-md shadow-blue-100" : "border text-gray-500 hover:bg-gray-50")}>{p}</button>
            ))}
            <button disabled={page >= meta.totalPage} onClick={() => setPage((p) => p + 1)} className="w-9 h-9 flex items-center justify-center rounded-xl border text-gray-500 disabled:opacity-40 hover:bg-gray-50 transition-all"><ChevronRight size={16} /></button>
          </div>
        </div>
      )}

      {/* Idea Detail Modal */}
      {selectedIdea && (
        <IdeaModal
          idea={selectedIdea}
          onClose={() => setSelectedIdea(null)}
          onApprove={(id) => handleStatusUpdate(id, "active")}
          onReject={(id) => handleStatusUpdate(id, "rejected")}
          isLoading={isUpdating}
        />
      )}
    </div>
  );
};

export default IdeasManagement;
