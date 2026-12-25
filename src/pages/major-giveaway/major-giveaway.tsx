import { useState, useRef, useMemo, type ChangeEvent } from "react";
import {
  Save,
  Edit3,
  Trash2,
  Trophy,
  X,
  Search as SearchIcon,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  useCreateGiveawayMutation,
  useDeleteGiveawayMutation,
  useGetAllGiveawaysQuery,
  useUpdateGiveawayMutation,
  useSetWinnerMutation,
} from "@/redux/features/giveaway/giveawayApi";
import { useGetAllUsersQuery, type UserMember } from "@/redux/features/user/userApi";
import { MajorGiveawayMobilePreview } from "@/components/giveaway/MajorGiveawayMobilePreview";

const todayDate = new Date().toISOString().split('T')[0];

const MajorGiveaway = () => {
  const [selectedGiveawayId, setSelectedGiveawayId] = useState<string | null>(null);
  const [selectedWeekNumber, setSelectedWeekNumber] = useState<number | null>(null);
  const [startDate, setStartDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [price, setPrice] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [endDate, setEndDate] = useState(todayDate);
  const [image, setImage] = useState<{ file?: File; preview: string } | null>(null);

  // Winner modal states
  const [winnerSearchModalOpen, setWinnerSearchModalOpen] = useState(false);
  const [selectedGiveawayForWinner, setSelectedGiveawayForWinner] = useState<any>(null);
  const [winnerSearch, setWinnerSearch] = useState("");
  const [selectedWinner, setSelectedWinner] = useState<UserMember | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: savedGiveaways, isFetching: isLoadingMajorGiveaway } = useGetAllGiveawaysQuery({ isMajorGiveaway: true });
  const [createGiveaway, { isLoading: isCreating }] = useCreateGiveawayMutation();
  const [updateGiveaway, { isLoading: isUpdating }] = useUpdateGiveawayMutation();
  const [deleteGiveaway, { isLoading: isDeleting }] = useDeleteGiveawayMutation();
  const [setGiveawayWinner, { isLoading: isSettingWinner }] = useSetWinnerMutation();

  const { data: allUsers } = useGetAllUsersQuery({ limit: 1000 });

  const giveaways = savedGiveaways?.data?.result ?? [];
  const isEditing = Boolean(selectedGiveawayId);
  const isBusy = isCreating || isUpdating || isDeleting || isLoadingMajorGiveaway;

  const memberSearchResults = useMemo(() => {
    if (!winnerSearch.trim() || !allUsers?.data?.result) return [];
    const searchLower = winnerSearch.toLowerCase();
    return allUsers.data.result.filter((user: UserMember) => {
      const fullName = user.fullName || `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || "";
      const birthName = (user as any).birthName || "";
      const syndicateId = user.syndicateNo || user.memberNumber || "";
      return (
        fullName.toLowerCase().includes(searchLower) ||
        birthName.toLowerCase().includes(searchLower) ||
        syndicateId.toString().toLowerCase().includes(searchLower)
      );
    }).slice(0, 10);
  }, [winnerSearch, allUsers]);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const preview = URL.createObjectURL(file);
      setImage({ file, preview });
    }
  };

  const removeImage = () => {
    setImage(null);
  };

  const resetForm = () => {
    setSelectedGiveawayId(null);
    setSelectedWeekNumber(null);
    setStartDate(new Date().toISOString().split('T')[0]);
    setPrice("");
    setTitle("");
    setDescription("");
    setEndDate(todayDate);
    setImage(null);
  };

  const handleSave = async () => {
    if (!title.trim() || !description.trim()) {
      toast.error("Title and Description are required.");
      return;
    }

    if (!startDate || !endDate) {
      toast.error("Start Date and End Date are required.");
      return;
    }

    if (new Date(startDate) >= new Date(endDate)) {
      toast.error("End date must be after start date.");
      return;
    }

    const formData = new FormData();
    const payload = {
      weekNumber: isEditing
        ? selectedWeekNumber ?? Math.floor(Date.now() / 1000)
        : Math.floor(Date.now() / 1000),
      title: title.trim(),
      prizeDescription: description.trim(),
      valueInNzd: Number(price) || 0,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      isMajorGiveaway: true,
    };

    formData.append('data', JSON.stringify(payload));
    if (image?.file) {
      formData.append('image', image.file);
    }

    const mutation = isEditing && selectedGiveawayId
      ? updateGiveaway({ id: selectedGiveawayId, body: formData }).unwrap()
      : createGiveaway(formData).unwrap();

    await toast.promise(mutation, {
      loading: isEditing ? 'Updating major giveaway details...' : 'Saving major giveaway details...',
      success: () => {
        resetForm();
        return isEditing ? 'Major giveaway updated successfully!' : 'Major giveaway created successfully!';
      },
      error: (err: any) => err?.data?.message || err?.data?.errorSources?.[0]?.message || err?.message || (isEditing ? 'Failed to update major giveaway' : 'Failed to save major giveaway'),
    });
  };

  const handleEdit = (giveaway: any) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSelectedGiveawayId(giveaway._id);
    setSelectedWeekNumber(giveaway.weekNumber ?? Math.floor(Date.now() / 1000));
    setStartDate(giveaway.startDate ? new Date(giveaway.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
    setTitle(giveaway.title ?? "");
    setDescription(giveaway.prizeDescription ?? "");
    setPrice(giveaway.valueInNzd?.toString() ?? "");
    setEndDate(giveaway.endDate ? new Date(giveaway.endDate).toISOString().split('T')[0] : todayDate);
    if (giveaway.image) {
      setImage({ preview: giveaway.image });
    } else {
      setImage(null);
    }
  };

  const handleDelete = (id: string) => {
    toast("Are you sure you want to delete this giveaway?", {
      description: "This action cannot be undone.",
      action: {
        label: "Confirm Delete",
        onClick: () => executeDelete(id),
      },
      cancel: {
        label: "Cancel",
        onClick: () => toast.dismiss(),
      },
      duration: 5000, 
    });
  };

  const executeDelete = async (id: string) => {
    try {
      await toast.promise(deleteGiveaway(id).unwrap(), {
        loading: 'Deleting giveaway...',
        success: () => {
          if (selectedGiveawayId === id) {
            resetForm();
          }
          return 'Giveaway deleted successfully!';
        },
        error: 'Could not delete giveaway.',
      });
    } catch (err) {
      console.error("Delete Error:", err);
    }
  };

  const handleDeclareWinner = async () => {
    if (!selectedWinner || !selectedGiveawayForWinner) {
      toast.error("Please select a member.");
      return;
    }

    await toast.promise(
      setGiveawayWinner({ id: selectedGiveawayForWinner._id, winnerId: selectedWinner._id }).unwrap(),
      {
        loading: "Declaring winner...",
        success: () => {
          setWinnerSearchModalOpen(false);
          setWinnerSearch("");
          setSelectedWinner(null);
          setSelectedGiveawayForWinner(null);
          return "Winner declared successfully!";
        },
        error: (err: any) => err?.data?.message || err?.data?.errorSources?.[0]?.message || err?.message || "Failed to declare winner",
      }
    );
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-6xl">
      <header className="mb-10">
        <h1 className="text-2xl font-black text-gray-800 tracking-tight">Major Giveaway</h1>
        <p className="text-sm text-gray-400 font-medium">
          Set prices, photos, titles, and non-overlapping date ranges
        </p>
      </header>

      <div className="space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <label className="text-lg font-black text-gray-800">Price ($NZD)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 2500"
                className="w-full h-14 px-5 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 font-medium text-gray-700 transition-all placeholder:text-gray-300"
              />
            </div>

            <div className="space-y-3">
              <label className="text-lg font-black text-gray-800">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Christmas Major Bike Giveaway"
                className="w-full h-14 px-5 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 font-medium text-gray-700 transition-all placeholder:text-gray-300"
              />
            </div>

            <div className="space-y-3">
              <label className="text-lg font-black text-gray-800">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter a description for this giveaway..."
                className="w-full h-40 p-5 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 font-medium text-gray-700 transition-all resize-none placeholder:text-gray-300 leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-lg font-black text-gray-800">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full h-14 px-5 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 font-medium text-gray-700 transition-all cursor-pointer"
                />
              </div>

              <div className="space-y-3">
                <label className="text-lg font-black text-gray-800">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full h-14 px-5 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 font-medium text-gray-700 transition-all cursor-pointer"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={handleSave}
                disabled={isBusy}
                className="bg-[#00AAFF] hover:bg-[#0099EE] gap-3 h-14 px-12 rounded-xl text-white font-black border-none shadow-xl shadow-blue-100 transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={22} />
                {isEditing ? 'Update Major Giveaway' : 'Save Major Giveaway'}
              </Button>
              {isEditing && (
                <Button
                  onClick={resetForm}
                  variant="outline"
                  className="h-14 px-8 rounded-xl font-bold border-gray-200 text-gray-600 hover:bg-gray-50"
                >
                  Cancel Edit
                </Button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleImageChange}
            />

            <MajorGiveawayMobilePreview
              title={title}
              description={description}
              price={price}
              endDate={endDate}
              imagePreview={image?.preview || null}
              onFileSelectClick={() => fileInputRef.current?.click()}
              onRemoveImage={removeImage}
            />
          </div>
        </div>

        <div className="rounded-[32px] border border-[#D9E8FF] bg-white shadow-sm overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-[#D9E8FF] bg-[#E8F2FF] px-6 py-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-black text-gray-800">Manage Major Giveaways</h2>
              <p className="text-sm text-gray-500">All scheduled major giveaways are listed below.</p>
            </div>
            <p className="text-sm font-bold text-blue-700">{giveaways.length} giveaways</p>
          </div>

          <Table className="min-w-full">
            <TableHeader className="bg-[#EBF5FF]">
              <TableRow className="hover:bg-transparent border-none">
                <TableHead className="px-6 py-4 font-black text-gray-500 uppercase text-[10px] tracking-widest">Title</TableHead>
                <TableHead className="px-6 py-4 font-black text-gray-500 uppercase text-[10px] tracking-widest">Value (NZD)</TableHead>
                <TableHead className="px-6 py-4 font-black text-gray-500 uppercase text-[10px] tracking-widest">Date Range (Start - End)</TableHead>
                <TableHead className="px-6 py-4 font-black text-gray-500 uppercase text-[10px] tracking-widest">Status</TableHead>
                <TableHead className="px-6 py-4 font-black text-gray-500 uppercase text-[10px] tracking-widest text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {giveaways.length === 0 ? (
                <TableRow className="border-gray-50 hover:bg-transparent">
                  <TableCell className="px-6 py-6 text-center text-sm text-gray-500" colSpan={5}>
                    No major giveaways found.
                  </TableCell>
                </TableRow>
              ) : (
                giveaways.map((giveaway: any) => {
                  const now = new Date();
                  const start = giveaway.startDate ? new Date(giveaway.startDate) : null;
                  const end = giveaway.endDate ? new Date(giveaway.endDate) : null;
                  const isWinnerDeclared = Boolean(giveaway.winner);
                  const isEnded = end ? end < now : false;
                  const isUpcoming = start ? start > now : false;

                  let statusText = "Active";
                  let statusBadgeClass = "bg-green-50 text-green-600 border-green-200";

                  if (isWinnerDeclared) {
                    statusText = "Winner Declared";
                    statusBadgeClass = "bg-purple-50 text-purple-600 border-purple-200";
                  } else if (isEnded) {
                    statusText = "Closed";
                    statusBadgeClass = "bg-gray-100 text-gray-500 border-gray-200";
                  } else if (isUpcoming) {
                    statusText = "Upcoming";
                    statusBadgeClass = "bg-blue-50 text-blue-600 border-blue-200";
                  }

                  const startFormatted = start ? start.toLocaleDateString() : "—";
                  const endFormatted = end ? end.toLocaleDateString() : "—";

                  const winnerName = giveaway.winner
                    ? giveaway.winner.fullName || `${giveaway.winner.firstName ?? ''} ${giveaway.winner.lastName ?? ''}`.trim() || giveaway.winner.email || 'Winner Declared'
                    : null;

                  return (
                    <TableRow key={giveaway._id} className="border-gray-50 hover:bg-blue-50/20 transition-colors">
                      <TableCell className="px-6 py-5 text-sm font-bold text-gray-700">
                        <div>{giveaway.title ?? giveaway.grandPrizeName ?? '—'}</div>
                        {winnerName && (
                          <div className="text-xs font-semibold text-yellow-600 mt-1 flex items-center gap-1">
                            <Trophy size={13} className="shrink-0 text-yellow-500" />
                            <span>Winner: {winnerName}</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="px-6 py-5 text-sm font-bold text-gray-700">{giveaway.valueInNzd ? `NZD ${giveaway.valueInNzd}` : '—'}</TableCell>
                      <TableCell className="px-6 py-5 text-xs text-gray-600 font-medium">
                        <div><span className="font-bold text-gray-700">Start:</span> {startFormatted}</div>
                        <div><span className="font-bold text-gray-700">End:</span> {endFormatted}</div>
                      </TableCell>
                      <TableCell className="px-6 py-5 text-xs">
                        <span className={`px-3 py-1 rounded-full border text-[11px] font-bold ${statusBadgeClass}`}>
                          {statusText}
                        </span>
                      </TableCell>
                      <TableCell className="px-6 py-5 text-center space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedGiveawayForWinner(giveaway);
                            setWinnerSearchModalOpen(true);
                          }}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-yellow-200 text-yellow-600 hover:bg-yellow-50 transition-colors"
                          title="Set Winner"
                        >
                          <Trophy size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEdit(giveaway)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Edit Giveaway"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(giveaway._id)}
                          disabled={isDeleting}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-100 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                          title="Delete Giveaway"
                        >
                          <Trash2 size={16} />
                        </button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Declare Winner Modal */}
      {winnerSearchModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 rounded-2xl p-4">
          <div className="bg-white rounded-[32px] shadow-xl p-8 w-full max-w-md max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-gray-800">
                Declare Winner{selectedGiveawayForWinner?.title ? ` - ${selectedGiveawayForWinner.title}` : ''}
              </h2>
              <button
                onClick={() => {
                  setWinnerSearchModalOpen(false);
                  setWinnerSearch("");
                  setSelectedWinner(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search by Birth Name, Syndicate ID..."
                  value={winnerSearch}
                  onChange={(e) => setWinnerSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF]"
                />
              </div>

              {winnerSearch.trim() && (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {memberSearchResults.length > 0 ? (
                    memberSearchResults.map((member: UserMember) => (
                      <div
                        key={member._id}
                        onClick={() => setSelectedWinner(member)}
                        className={cn(
                          "p-3 rounded-lg border cursor-pointer transition-all",
                          selectedWinner?._id === member._id
                            ? "bg-blue-50 border-[#00AAFF]"
                            : "bg-white border-gray-200 hover:border-[#00AAFF]"
                        )}
                      >
                        <p className="font-bold text-gray-800">
                          {member.fullName || `${member.firstName ?? ''} ${member.lastName ?? ''}`.trim()}
                        </p>
                        <p className="text-xs text-gray-500">{member.email}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-gray-400 text-sm py-4">No members found</p>
                  )}
                </div>
              )}

              {selectedWinner && (
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <p className="text-sm text-gray-600 mb-1">Selected Winner:</p>
                  <p className="font-black text-gray-800">
                    {selectedWinner.fullName || `${selectedWinner.firstName ?? ''} ${selectedWinner.lastName ?? ''}`.trim()}
                  </p>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button
                  onClick={() => {
                    setWinnerSearchModalOpen(false);
                    setWinnerSearch("");
                    setSelectedWinner(null);
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleDeclareWinner}
                  disabled={isSettingWinner || !selectedWinner}
                  className="flex-1 bg-[#00AAFF] hover:bg-[#0099EE] gap-2 text-white font-black disabled:opacity-50"
                >
                  {isSettingWinner ? <Loader2 className="animate-spin" size={18} /> : <Trophy size={18} />}
                  Declare Winner
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MajorGiveaway;

