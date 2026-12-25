/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo } from "react";
import {
  Share2,
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  Eye,
  Award,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  useGetSocialShareSubmissionsQuery,
  useReviewSocialShareMutation,
  type SocialShareSubmission,
} from "@/redux/features/social-share/socialShareApi";

const PAGE_LIMIT = 10;

const platformBadge = (platform: string) => {
  const styles: Record<string, string> = {
    tiktok: "bg-gray-900 text-white",
    facebook: "bg-blue-600 text-white",
    instagram: "bg-gradient-to-r from-purple-500 to-pink-500 text-white",
  };
  return (
    <span
      className={cn(
        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wide",
        styles[platform] ?? "bg-gray-100 text-gray-500"
      )}
    >
      {platform}
    </span>
  );
};

const statusBadge = (status: string) => {
  const styles: Record<string, string> = {
    pending: "bg-yellow-50 text-yellow-600 border-yellow-100",
    approved: "bg-green-50 text-green-600 border-green-100",
    rejected: "bg-red-50 text-red-500 border-red-100",
  };
  const icons: Record<string, any> = {
    pending: Clock,
    approved: CheckCircle,
    rejected: XCircle,
  };
  const Icon = icons[status] ?? Clock;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wide border",
        styles[status] ?? "bg-gray-50 text-gray-500 border-gray-100"
      )}
    >
      <Icon size={12} />
      {status}
    </span>
  );
};

const SocialShareSubmissions = () => {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("pending");
  const [selectedSubmission, setSelectedSubmission] =
    useState<SocialShareSubmission | null>(null);

  const { data, isLoading } = useGetSocialShareSubmissionsQuery({
    page,
    limit: PAGE_LIMIT,
    status: filter,
  });
  const [reviewSocialShare, { isLoading: isReviewing }] =
    useReviewSocialShareMutation();

  const submissions = data?.data?.result ?? [];
  const meta = data?.data?.meta;
  const totalPages = meta?.totalPage ?? 1;

  const handleReview = async (id: string, status: "approved" | "rejected") => {
    try {
      await toast.promise(reviewSocialShare({ id, status }).unwrap(), {
        loading: `Reviewing submission...`,
        success: `Submission ${status} successfully.`,
        error: "Failed to review submission.",
      });
      setSelectedSubmission(null);
    } catch {
      // handled by toast
    }
  };

  const paginationPages = useMemo(() => {
    const maxButtons = 7;
    const pages: number[] = [];
    if (totalPages <= maxButtons) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      let start = Math.max(2, page - 1);
      let end = Math.min(totalPages - 1, page + 1);
      if (page <= 3) {
        start = 2;
        end = Math.min(maxButtons - 1, totalPages - 1);
      }
      if (page >= totalPages - 2) {
        start = Math.max(2, totalPages - maxButtons + 2);
        end = totalPages - 1;
      }
      if (start > 2) pages.push(-1); // ellipsis
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push(-2); // ellipsis
      pages.push(totalPages);
    }
    return pages;
  }, [page, totalPages]);

  const filterTabs = [
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-[26px] font-black text-gray-800 tracking-tight">
          Social Share Submissions
        </h1>
        <p className="text-sm text-gray-400 font-medium">
          Review and manage social media share submissions
        </p>
      </header>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-8">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setFilter(tab.value);
              setPage(1);
            }}
            className={cn(
              "px-5 py-2 rounded-full text-xs font-black uppercase tracking-wide transition-all",
              filter === tab.value
                ? "bg-[#00AAFF] text-white shadow-md shadow-blue-200"
                : "bg-white text-gray-500 border border-gray-100 hover:border-blue-200"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-[32px] shadow-sm border border-gray-50 overflow-hidden flex flex-col min-h-[300px]">
        <Table>
          <TableHeader className="bg-[#EBF5FF]">
            <TableRow className="hover:bg-transparent border-none">
              <TableHead className="px-6 py-5 font-bold text-gray-600">
                User
              </TableHead>
              <TableHead className="px-6 py-5 font-bold text-gray-600">
                Platform
              </TableHead>
              <TableHead className="px-6 py-5 font-bold text-gray-600">
                Post Link
              </TableHead>
              <TableHead className="px-6 py-5 font-bold text-gray-600">
                Proof Image
              </TableHead>
              <TableHead className="px-6 py-5 font-bold text-gray-600 text-center">
                Points
              </TableHead>
              <TableHead className="px-6 py-5 font-bold text-gray-600">
                Status
              </TableHead>
              <TableHead className="px-6 py-5 font-bold text-gray-600 text-center">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-20">
                  <Loader2
                    size={28}
                    className="animate-spin inline text-[#00AAFF]"
                  />
                </TableCell>
              </TableRow>
            ) : submissions.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-20 text-gray-300"
                >
                  No submissions found.
                </TableCell>
              </TableRow>
            ) : (
              submissions.map((sub) => (
                <TableRow
                  key={sub._id}
                  className="border-gray-50 hover:bg-blue-50/20 transition-all group"
                >
                  {/* User */}
                  <TableCell className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-black text-[#00AAFF] uppercase overflow-hidden">
                        {sub.user?.image ? (
                          <img
                            src={sub.user.image}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          (sub.user?.firstName?.[0] ?? "U")
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800 leading-none mb-1">
                          {sub.user?.firstName} {sub.user?.lastName}
                        </p>
                        <p className="text-[10px] text-gray-400 font-medium">
                          {sub.user?.memberNumber}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  {/* Platform */}
                  <TableCell className="px-6 py-5">
                    {platformBadge(sub.platform)}
                  </TableCell>

                  {/* Post Link */}
                  <TableCell className="px-6 py-5">
                    <a
                      href={sub.postLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#00AAFF] hover:underline max-w-[180px] truncate"
                      title={sub.postLink}
                    >
                      <ExternalLink size={12} className="shrink-0" />
                      <span className="truncate">{sub.postLink}</span>
                    </a>
                  </TableCell>

                  {/* Proof Image */}
                  <TableCell className="px-6 py-5">
                    <button
                      type="button"
                      onClick={() => setSelectedSubmission(sub)}
                      className="p-2 rounded-xl bg-gray-100 text-gray-400 hover:bg-[#00AAFF] hover:text-white transition-all"
                    >
                      <Eye size={16} />
                    </button>
                  </TableCell>

                  {/* Points */}
                  <TableCell className="px-6 py-5 text-center">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-50 text-amber-600 text-[11px] font-black border border-amber-100">
                      <Award size={12} />
                      {sub.pointsToAward}
                    </span>
                  </TableCell>

                  {/* Status */}
                  <TableCell className="px-6 py-5">
                    {statusBadge(sub.status)}
                  </TableCell>

                  {/* Action */}
                  <TableCell className="px-6 py-5 text-center">
                    {sub.status === "pending" ? (
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          disabled={isReviewing}
                          onClick={() => handleReview(sub._id, "approved")}
                          className="p-2 rounded-xl bg-green-50 text-green-500 hover:bg-green-500 hover:text-white transition-all border border-green-100"
                        >
                          <CheckCircle size={16} />
                        </button>
                        <button
                          type="button"
                          disabled={isReviewing}
                          onClick={() => handleReview(sub._id, "rejected")}
                          className="p-2 rounded-xl bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all border border-red-100"
                        >
                          <XCircle size={16} />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 font-medium italic">
                        Reviewed
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-auto p-6 border-t border-gray-50 flex justify-center items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((c) => Math.max(1, c - 1))}
              disabled={page === 1}
              className={cn(
                "px-3 py-2 rounded-md text-sm font-semibold transition",
                page === 1
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              )}
            >
              Prev
            </button>

            {paginationPages.map((p, idx) =>
              p < 0 ? (
                <span key={`ellipsis-${idx}`} className="px-2 text-gray-400">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={cn(
                    "h-9 w-9 rounded-full text-sm font-semibold transition",
                    page === p
                      ? "bg-[#00AAFF] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  )}
                >
                  {p}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => setPage((c) => Math.min(totalPages, c + 1))}
              disabled={page === totalPages}
              className={cn(
                "px-3 py-2 rounded-md text-sm font-semibold transition",
                page === totalPages
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              )}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Proof Image Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={() => setSelectedSubmission(null)}
          />
          <div className="relative bg-white w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-300 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-[#00AAFF] p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Share2 size={20} className="text-blue-100" />
                <div>
                  <h3 className="text-xl font-black italic tracking-tight">
                    Submission Proof
                  </h3>
                  <p className="text-xs text-blue-100 mt-0.5">
                    {selectedSubmission.user?.firstName}{" "}
                    {selectedSubmission.user?.lastName} —{" "}
                    {selectedSubmission.platform}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-all"
              >
                <span className="sr-only">Close</span>✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 flex-1 overflow-y-auto">
              <div className="rounded-2xl border border-gray-100 overflow-hidden mb-6">
                <img
                  src={selectedSubmission.proofImage}
                  alt="Proof"
                  className="w-full object-contain max-h-[400px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Platform
                  </p>
                  <p className="text-sm font-bold text-gray-800 capitalize">
                    {selectedSubmission.platform}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Points to Award
                  </p>
                  <p className="text-sm font-bold text-amber-600">
                    {selectedSubmission.pointsToAward} pts
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Member
                  </p>
                  <p className="text-sm font-bold text-gray-800">
                    {selectedSubmission.user?.firstName}{" "}
                    {selectedSubmission.user?.lastName}
                  </p>
                  <p className="text-[10px] text-gray-400">
                    {selectedSubmission.user?.memberNumber}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Status
                  </p>
                  <div className="mt-0.5">{statusBadge(selectedSubmission.status)}</div>
                </div>
              </div>

              {/* Action Buttons */}
              {selectedSubmission.status === "pending" && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={isReviewing}
                    onClick={() =>
                      handleReview(selectedSubmission._id, "approved")
                    }
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-green-500 text-white font-bold text-sm hover:bg-green-600 transition-all disabled:opacity-50"
                  >
                    {isReviewing ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <CheckCircle size={16} />
                    )}
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={isReviewing}
                    onClick={() =>
                      handleReview(selectedSubmission._id, "rejected")
                    }
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-500 text-white font-bold text-sm hover:bg-red-600 transition-all disabled:opacity-50"
                  >
                    {isReviewing ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <XCircle size={16} />
                    )}
                    Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SocialShareSubmissions;
