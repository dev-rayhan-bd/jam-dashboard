/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo, useEffect } from "react";
import { Search, Maximize2, Ban, CheckCircle, MoreVertical, Edit2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserDetailsModal } from "@/components/dashboard/user-management/user-details-modal";
import { ActionModal } from "@/components/dashboard/user-management/action-modals";
import { ManagePointsModal } from "@/components/dashboard/user-management/manage-points-modal";
import { toast } from "sonner";
import { useGetAllUsersQuery, useUpdateUserStatusMutation, type UserMember } from "@/redux/features/user/userApi";

const PAGE_LIMIT = 10;

const UserManagement = () => {
  const [search, setSearch] = useState("");
  const [pendingSearch, setPendingSearch] = useState("");
  const [filter, setFilter] = useState("All Users");
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<UserMember | null>(null);
  const [modalType, setModalType] = useState<'details' | 'block' | 'unblock' | 'points' | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  const toggleDropdown = (id: string | undefined) => {
    if (!id) return;
    setOpenDropdownId(prev => prev === id ? null : id);
  };

  const queryStatus =
    filter === "All Users"
      ? undefined
      : filter === "Active"
      ? "active"
      : filter === "Suspended"
      ? "blocked"
      : undefined;
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => setSearchTerm(pendingSearch), 300);
    return () => window.clearTimeout(timeout);
  }, [pendingSearch]);

  const { data, isLoading, isError, refetch } = useGetAllUsersQuery({
    searchTerm: searchTerm || undefined,
    status: queryStatus,
    page,
    limit: PAGE_LIMIT,
  });

  const [updateUserStatus] = useUpdateUserStatusMutation();
  const members = data?.data?.result ?? [];
  const meta = data?.data?.meta;
  const totalPages = meta?.totalPage ?? 1;

  const paginationPages = useMemo(() => {
    const maxButtons = 7;
    const start = Math.max(1, Math.min(page - 3, totalPages - maxButtons + 1));
    const end = Math.min(totalPages, start + maxButtons - 1);
    return Array.from({ length: end - start + 1 }, (_, idx) => start + idx);
  }, [page, totalPages]);

  const buildDisplayName = (user: UserMember) => {
    if (user.birthName) return user.birthName;
    if (user.name) return user.name;
    if (user.fullName) return user.fullName;
    return `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || "Unknown";
  };

  const buildSyndicateId = (user: UserMember) => {
    const raw = user.syndicateNo ?? user.memberNumber ?? user.id ?? user._id;
    return raw ? String(raw).replace(/^#+/, "") : null;
  };

  const handleStatusChange = async () => {
    if (!selectedUser) return;
    const currentStatus = selectedUser.status?.toLowerCase();
    const newStatus = currentStatus === "active" ? "blocked" : "active";

    try {
      await updateUserStatus({ id: selectedUser._id ?? selectedUser.id ?? "", status: newStatus }).unwrap();
      toast.success(`User successfully ${newStatus === "active" ? "unblocked" : "blocked"}.`);
      setModalType(null);
      setSelectedUser(null);
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || "Unable to update user status.");
    }
  };

  const handleFilterChange = (value: string) => {
    setFilter(value);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPendingSearch(value);
    setPage(1);
  };

  if (isLoading) {
    return (
      <div className="animate-in fade-in duration-500 flex items-center justify-center min-h-[400px]">
        <div className="text-base font-bold text-gray-600">Loading members...</div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="animate-in fade-in duration-500 flex flex-col items-center justify-center min-h-[400px] gap-4 text-center">
        <p className="text-lg font-black text-gray-700">Unable to load members.</p>
        <p className="text-sm text-gray-500">Please try again or refresh the page.</p>
        <button onClick={() => refetch()} className="px-5 py-3 rounded-xl bg-[#00AAFF] text-white font-bold">Retry</button>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-8">
        <h1 className="text-2xl font-black text-gray-800">User Management</h1>
        <p className="text-sm text-gray-400 font-medium">Search members by Birth Name or Syndicate ID</p>
      </header>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-[24px] shadow-sm border border-gray-50 flex items-center justify-between mb-8 gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search Birth Name or #F150..." 
            value={search} 
            onChange={(e) => handleSearchChange(e.target.value)} 
            className="w-full pl-12 pr-4 py-2.5 bg-[#F8FAFF] rounded-xl text-sm border-none focus:ring-1 focus:ring-blue-100 outline-none font-bold" 
          />
        </div>
        <div className="flex gap-2">
          {["All Users", "Active", "Suspended"].map(t => (
            <button key={t} onClick={() => handleFilterChange(t)} className={cn("px-6 py-2.5 rounded-xl text-sm font-black transition-all", filter === t ? "bg-[#00AAFF] text-white shadow-lg" : "bg-white text-gray-400 border hover:bg-gray-50")}>{t}</button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-gray-50 overflow-hidden flex flex-col min-h-[550px]">
        <Table>
          <TableHeader className="bg-[#EBF5FF]">
            <TableRow className="hover:bg-transparent border-none">
              <TableHead className="w-16 px-6 font-black text-gray-500 uppercase text-[10px] tracking-widest">#</TableHead>
              <TableHead className="px-6 font-black text-gray-500 uppercase text-[10px] tracking-widest">Birth Name (Syndicate No)</TableHead>
              <TableHead className="px-6 font-black text-gray-500 uppercase text-[10px] tracking-widest">Phone Number</TableHead>
              <TableHead className="px-6 font-black text-gray-500 uppercase text-[10px] tracking-widest">Status</TableHead>
              <TableHead className="px-6 font-black text-gray-500 uppercase text-[10px] tracking-widest">Points</TableHead>
              <TableHead className="px-6 font-black text-gray-500 uppercase text-[10px] tracking-widest text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((u, idx) => (
              <TableRow key={u._id ?? u.id ?? idx} className="border-gray-50 hover:bg-blue-50/20 transition-colors">
                <TableCell className="px-6 py-5 font-bold text-gray-300">#{((meta?.page ?? 1) - 1) * PAGE_LIMIT + idx + 1}</TableCell>
                <TableCell className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-black text-[#00AAFF] uppercase overflow-hidden">
                      {u.image ? (
                        <img src={u.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        buildDisplayName(u).charAt(0)
                      )}
                    </div>
                    <div>
                      <p className="text-[14px] font-black text-gray-800 leading-none mb-1">
                        {buildSyndicateId(u) ? (
                          <span className="text-[#00AAFF] mr-1">#{buildSyndicateId(u)}</span>
                        ) : null}
                        {buildDisplayName(u)}
                      </p>
                      <p className="text-[10px] text-gray-400 font-bold">{u.email ?? "—"}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-5 text-sm font-bold text-gray-600">{u.phoneNumber ?? u.phone ?? "—"}</TableCell>
                <TableCell className="px-6 py-5">
                  <span className={cn(
                    "px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter",
                    u.status === "Active" ? "bg-green-50 text-green-500" : "bg-red-50 text-red-400"
                  )}>
                    {u.status ?? "Unknown"}
                  </span>
                </TableCell>
                <TableCell className="px-6 py-5">
                  <div className="flex items-center gap-2 relative">
                    <span className="font-bold text-gray-600">{u.shredPoints ?? 0}</span>
                    <button onClick={(e) => { e.stopPropagation(); toggleDropdown(u._id ?? u.id); }} className="text-gray-400 hover:text-gray-600 p-1 rounded-md hover:bg-gray-100 transition-colors">
                      <MoreVertical size={16} />
                    </button>
                    {openDropdownId === (u._id ?? u.id) && (
                      <div className="absolute top-8 left-8 z-50 mt-1 w-36 bg-white rounded-xl shadow-xl border border-gray-100 py-1" onMouseLeave={() => setOpenDropdownId(null)}>
                        <button 
                          onClick={() => { setModalType('points'); setSelectedUser(u); setOpenDropdownId(null); }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-blue-50 hover:text-[#00AAFF] flex items-center gap-2 font-bold transition-colors"
                        >
                          <Edit2 size={14} /> Edit Points
                        </button>
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell className="px-6 py-5">
                  <div className="flex justify-center gap-2">
                    <button onClick={() => { setSelectedUser(u); setModalType('details'); }} className="p-2 hover:bg-blue-50 text-gray-400 hover:text-[#00AAFF] rounded-xl transition-all" title="View Profile"><Maximize2 size={16}/></button>
                    <button
                      onClick={() => { setSelectedUser(u); setModalType(u.status?.toLowerCase() === 'active' ? 'block' : 'unblock'); }}
                      className={cn(
                        "p-2 rounded-xl transition-all",
                        u.status?.toLowerCase() === "active"
                          ? "hover:bg-green-50 text-green-300 hover:text-green-500"
                          : "hover:bg-red-50 text-red-300 hover:text-red-500"
                      )}
                      title={u.status?.toLowerCase() === 'active' ? 'Block user' : 'Unblock user'}
                    >
                      {u.status?.toLowerCase() === "active" ?  <CheckCircle size={16}/>:<Ban size={16}/> }  
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Empty State */}
        {members.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center p-20 text-gray-300">
            <Search size={48} className="mb-4 opacity-20" />
            <p className="text-lg font-black italic">No members found with that criteria</p>
          </div>
        )}

        <div className="mt-auto p-8 border-t border-gray-50 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs font-black uppercase tracking-[0.24em] text-gray-400">
            Page {page} of {totalPages}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-[#F3F8FF] text-[#00AAFF] disabled:opacity-40"
            >
              Prev
            </button>
            {paginationPages.map((pageNumber) => (
              <button
                key={pageNumber}
                onClick={() => setPage(pageNumber)}
                className={cn(
                  "w-9 h-9 rounded-full text-xs font-black transition-all",
                  pageNumber === page
                    ? "bg-[#00AAFF] text-white"
                    : "bg-[#F3F8FF] text-gray-500 hover:bg-blue-100"
                )}
              >
                {pageNumber}
              </button>
            ))}
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-[#F3F8FF] text-[#00AAFF] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* --- ALL MODALS --- */}
      {modalType === 'details' && <UserDetailsModal user={selectedUser} onClose={() => setModalType(null)} />}
      {modalType === 'points' && <ManagePointsModal user={selectedUser} onClose={() => setModalType(null)} />}
      {(modalType === 'block' || modalType === 'unblock') && (
        <ActionModal
          type={modalType}
          onClose={() => setModalType(null)}
          onConfirm={handleStatusChange}
        />
      )}
    </div>
  );
};

export default UserManagement;