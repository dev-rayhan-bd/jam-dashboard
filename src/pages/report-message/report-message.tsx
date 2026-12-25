/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo } from "react";
import {
  MessageSquare,
  User,
  Image as ImageIcon,
  AlertTriangle,
  Search,
  X,
  Clock,
  MoreHorizontal,
  Save,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useGetReportsQuery, useResolveReportMutation, useBlockUserMutation, type ReportItem} from "@/redux/features/report/reportApi";

const ReportMessagePage = () => {
  const [search] = useState("");
  const [page, setPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);

  const { data } = useGetReportsQuery({ page, limit: 10, search });
  const [resolveReport, { isLoading: isResolving }] = useResolveReportMutation();
  const [blockUser, { isLoading: isBlocking }] = useBlockUserMutation();
  const reports = data?.data?.result ?? [];
  const totalPage = Math.max(1, data?.data?.meta?.totalPage ?? 1);

  const handleResolve = async (id?: string) => {
    if (!id) return;
    try {
      await toast.promise(resolveReport(id).unwrap(), {
        loading: "Resolving report...",
        success: "Report resolved successfully.",
        error: "Failed to resolve report.",
      });
      setSelectedReport(null);
    } catch (e) {
      // handled by toast
    }
  };

  const handleBlock = async (userId?: string) => {
    if (!userId) return;
    try {
      await toast.promise(blockUser(userId).unwrap(), {
        loading: "Blocking user...",
        success: "User blocked for 24 hours.",
        error: "Failed to block user.",
      });
      setSelectedReport(null);
    } catch (e) {
      // handled by toast
    }
  };

  const filteredReports = useMemo(() => reports, [reports]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-8">
        <h1 className="text-[26px] font-black text-gray-800 tracking-tight">Report Management</h1>
        <p className="text-sm text-gray-400 font-medium">Search and resolve user reports</p>
      </header>

      {/* Search bar only (tabs removed) */}
      {/* <div className="bg-white p-4 rounded-[24px] shadow-sm border border-gray-50 flex items-center justify-between mb-8 gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by name, email or reason..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-12 pr-4 py-2.5 bg-[#F8FAFF] rounded-xl text-sm border-none focus:ring-1 focus:ring-blue-100 outline-none font-medium"
          />
        </div>
      </div> */}

      {/* Reports Table */}
      <div className="bg-white rounded-[32px] shadow-sm border border-gray-50 overflow-hidden flex flex-col min-h-[300px]">
        <Table>
          <TableHeader className="bg-[#EBF5FF]">
            <TableRow className="hover:bg-transparent border-none">
              <TableHead className="px-6 py-5 font-bold text-gray-600">Reporter</TableHead>
              <TableHead className="px-6 py-5 font-bold text-gray-600">Reported User</TableHead>
              <TableHead className="px-6 py-5 font-bold text-gray-600 text-center">Type</TableHead>
              <TableHead className="px-6 py-5 font-bold text-gray-600">Status</TableHead>
              <TableHead className="px-6 py-5 font-bold text-gray-600">Reason</TableHead>
              <TableHead className="px-6 py-5 font-bold text-gray-600 text-center">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredReports.map((report) => (
              <TableRow key={report._id} className="border-gray-50 hover:bg-blue-50/20 transition-all group">
                <TableCell className="px-6 py-5">
                  <p className="text-sm font-bold text-gray-800 leading-none mb-1">{report.reporter?.name}</p>
                  <p className="text-[10px] text-gray-400 font-medium">{report.reporter?.email}</p>
                </TableCell>

                <TableCell className="px-6 py-5">
                  <p className="text-sm font-bold text-gray-800 leading-none mb-1">{report.reportedUser?.name}</p>
                  <p className="text-[10px] text-gray-400 font-medium">{report.reportedUser?.email}</p>
                </TableCell>

                <TableCell className="px-6 py-5">
                  <div className="flex justify-center">
                    <div className={cn(
                      "inline-flex items-center gap-2 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter border",
                      report.type === "Message" ? "bg-blue-50 border-blue-100 text-blue-500" :
                        report.type === "Profile" ? "bg-purple-50 border-purple-100 text-purple-500" :
                        "bg-orange-50 border-orange-100 text-orange-500"
                    )}>
                      {report.type === "Message" && <MessageSquare size={12} />}
                      {report.type === "Profile" && <User size={12} />}
                      {report.type === "Story" && <ImageIcon size={12} />}
                      {report.type}
                    </div>
                  </div>
                </TableCell>

                <TableCell className="px-6 py-5">
                  <span className={cn(
                    "text-sm font-bold flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] uppercase tracking-wide border",
                    report.status?.toLowerCase() === "resolved"
                      ? "bg-green-50 border-green-100 text-green-600"
                      : "bg-red-50 border-red-100 text-red-500"
                  )}>
                    {report.status?.toLowerCase() === "resolved" ? <Save size={12} /> : <AlertTriangle size={12} />}
                    {report.status}
                  </span>
                </TableCell>
                <TableCell className="px-6 py-5">
                  <span className="text-sm text-red-500 font-bold flex items-center gap-1.5 italic">
                    <AlertTriangle size={14} /> {report.reason}
                  </span>
                </TableCell>

                <TableCell className="px-6 py-5 text-center">
                  <button
                    onClick={() => setSelectedReport(report)}
                    className="p-2 rounded-xl transition-all shadow-sm bg-gray-100 group-hover:bg-[#00AAFF] text-gray-400 group-hover:text-white"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {(!reports || reports.length === 0) && (
          <div className="flex-1 flex flex-col items-center justify-center p-20 text-gray-300">
            <Search size={48} className="mb-2 opacity-20" />
            <p className="text-lg font-bold">No matching reports found</p>
          </div>
        )}

        {/* Pagination UI */}
        <div className="mt-auto p-6 border-t border-gray-50 flex justify-center items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((c) => Math.max(1, c - 1))}
            disabled={page === 1}
            className={`px-3 py-2 rounded-md text-sm font-semibold transition ${page === 1 ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
          >
            Prev
          </button>

          {Array.from({ length: totalPage }, (_, idx) => {
            const p = idx + 1;
            return (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`h-9 w-9 rounded-full text-sm font-semibold transition ${page === p ? "bg-[#00AAFF] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                {p}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setPage((c) => Math.min(totalPage, c + 1))}
            disabled={page === totalPage}
            className={`px-3 py-2 rounded-md text-sm font-semibold transition ${page === totalPage ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
          >
            Next 
          </button>
        </div>
      </div>

      {/* Details Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setSelectedReport(null)} />

          <div className="relative bg-white w-full max-w-xl rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-300 flex flex-col max-h-[90vh]">
            <div className="bg-[#00AAFF] p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <AlertTriangle size={20} className="text-blue-100" />
                <h3 className="text-xl font-black italic tracking-tight">Reported {selectedReport.type} Details</h3>
              </div>
              <button onClick={() => setSelectedReport(null)} className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-all"><X size={18} /></button>
            </div>

            <div className="p-8 overflow-y-auto space-y-8 custom-scrollbar">
              <div className="grid grid-cols-2 gap-6 bg-[#F8FAFF] p-6 rounded-2xl border border-blue-50">
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Reporter</span>
                  <p className="text-sm font-bold text-gray-800">{selectedReport.reporter?.name}</p>
                  <p className="text-[11px] text-gray-500">{selectedReport.reporter?.email}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-red-400 uppercase tracking-widest">Reported User</span>
                  <p className="text-sm font-bold text-gray-800">{selectedReport.reportedUser?.name}</p>
                  <p className="text-[11px] text-gray-500">{selectedReport.reportedUser?.email}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-[#00AAFF] uppercase tracking-widest flex items-center gap-2">
                    <MessageSquare size={14} /> Violation Content
                  </span>
                  <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                    <Clock size={12} /> {selectedReport.createdAt ? new Date(selectedReport.createdAt).toLocaleDateString() : "N/A"} {selectedReport.createdAt ? new Date(selectedReport.createdAt).toLocaleTimeString() : ""}
                  </span>
                </div>
                <div className="p-5 bg-blue-50/30 border border-blue-100 rounded-2xl shadow-inner">
                  {(() => {
                    const isUrl = selectedReport.violationContent?.startsWith("http://") || selectedReport.violationContent?.startsWith("https://");
                    const text = isUrl ? null : selectedReport.violationContent;
                    const file = selectedReport.file || (isUrl ? selectedReport.violationContent : null);

                    return (
                      <>
                        {text ? (
                          <p className="text-[15px] text-gray-700 leading-relaxed font-medium italic">"{text}"</p>
                        ) : null}
                        {file ? (
                          <div className={cn(
                            "rounded-xl overflow-hidden border border-blue-100 bg-white flex items-center justify-center",
                            text ? "mt-4" : ""
                          )}>
                            {file.match(/\.(jpeg|jpg|gif|png|webp)$/i) || file.includes('image/upload') ? (
                              <img src={file} alt="Violation" className="w-full object-contain max-h-[350px]" />
                            ) : (
                              <div className="flex items-center justify-center gap-2 p-4 w-full bg-blue-50/50 hover:bg-blue-50 transition-colors">
                                <ImageIcon size={18} className="text-blue-500" />
                                <a href={file} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-sm font-medium">
                                  View Attachment
                                </a>
                              </div>
                            )}
                          </div>
                        ) : null}
                        {!text && !file ? (
                           <p className="text-[15px] text-gray-700 leading-relaxed font-medium italic">"N/A"</p>
                        ) : null}
                      </>
                    );
                  })()}
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Reporter's Comment</span>
                <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
                  <p className="text-sm text-gray-600 font-medium">{selectedReport.reporterComment ?? "N/A"}</p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={() => setSelectedReport(null)} className="px-6 text-sm font-bold text-gray-400 hover:text-gray-600 transition-all">Dismiss</button>
              <Button
                onClick={() => handleBlock(selectedReport.reportedUser?._id)}
                disabled={isBlocking || selectedReport.status?.toLowerCase() === "resolved"}
                className={cn(
                  "px-6 h-11 rounded-xl font-black text-xs uppercase tracking-widest border-none transition-all",
                  isBlocking || selectedReport.status?.toLowerCase() === "resolved"
                    ? "bg-red-200 text-red-500 cursor-not-allowed shadow-none"
                    : "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-400/20"
                )}
              >
                Block User (24h)
              </Button>
              <Button
                onClick={() => handleResolve(selectedReport._id)}
                disabled={isResolving || selectedReport.status?.toLowerCase() === "resolved"}
                className={cn(
                  "px-8 h-11 rounded-xl font-black text-xs uppercase tracking-widest border-none transition-all",
                  isResolving || selectedReport.status?.toLowerCase() === "resolved"
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none"
                    : "bg-[#00AAFF] hover:bg-[#0099EE] text-white shadow-lg shadow-blue-400/20"
                )}
              >
                {selectedReport.status?.toLowerCase() === "resolved" ? "Already Resolved" : "Resolve & Close"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportMessagePage;