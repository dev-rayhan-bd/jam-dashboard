import { useState, useRef, useMemo, useEffect } from "react";
import { 
  ChevronDown,
  Save, 
  CheckCircle, Loader2, Edit2, List, Trophy, X, Search as SearchIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useCreateGiveawayMutation, useGetAllGiveawaysQuery, useUpdateGiveawayMutation, useSetWinnerMutation } from "@/redux/features/giveaway/giveawayApi";
import { useGetAllUsersQuery, type UserMember } from "@/redux/features/user/userApi";
import { WeeklyPrizeMobilePreview } from "@/components/giveaway/WeeklyPrizeMobilePreview";

const todayDate = new Date().toISOString().split('T')[0];

const WeeklyPrizePage = () => {
  // --- States ---
  const [selectedWeek, setSelectedWeek] = useState("1");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [valueInNzd, setValueInNzd] = useState("");
  const [startDate, setStartDate] = useState(todayDate);
  const [endDate, setEndDate] = useState(todayDate);
  const [endTime, setEndTime] = useState("23:59");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'form' | 'presets'>('form');
  const [selectedGiveawayId, setSelectedGiveawayId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [winnerSearchModalOpen, setWinnerSearchModalOpen] = useState(false);
  const [selectedGiveawayForWinner, setSelectedGiveawayForWinner] = useState<any>(null);
  const [winnerSearch, setWinnerSearch] = useState("");
  const [selectedWinner, setSelectedWinner] = useState<UserMember | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [createGiveaway, { isLoading: isCreating }] = useCreateGiveawayMutation();
  const [updateGiveaway, { isLoading: isUpdating }] = useUpdateGiveawayMutation();
  const [setWinner, { isLoading: isSettingWinner }] = useSetWinnerMutation();
  const { data: savedGiveaways } = useGetAllGiveawaysQuery({ isMajorGiveaway: false });
  const { data: allUsers } = useGetAllUsersQuery({ limit: 1000 });
  const existingWeekNumbers = useMemo(
    () => new Set<number>(savedGiveaways?.data?.result?.map((item) => Number(item.weekNumber)).filter((week) => !Number.isNaN(week)) ?? []),
    [savedGiveaways]
  );
  const giveawayMap = useMemo(
    () => new Map(savedGiveaways?.data?.result?.map((item) => [Number(item.weekNumber), item]) ?? []),
    [savedGiveaways]
  );
  const memberSearchResults = useMemo(() => {
    if (!winnerSearch.trim() || !allUsers?.data?.result) return [];
    const searchLower = winnerSearch.toLowerCase();
    return allUsers.data.result.filter((user: UserMember) => {
      const fullName = user.fullName || `${user.firstName} ${user.lastName}`.trim() || "";
      const birthName = (user as any).birthName || "";
      const syndicateId = user.syndicateNo || user.memberNumber || "";
      return (
        fullName.toLowerCase().includes(searchLower) ||
        birthName.toLowerCase().includes(searchLower) ||
        syndicateId.toString().toLowerCase().includes(searchLower)
      );
    }).slice(0, 10);
  }, [winnerSearch, allUsers]);

  useEffect(() => {
    if (isEditing) return;
    const currentWeek = Number(selectedWeek);
    if (existingWeekNumbers.has(currentWeek)) {
      const firstAvailable = Array.from({ length: 52 }, (_, idx) => idx + 1).find((week) => !existingWeekNumbers.has(week));
      if (firstAvailable) {
        setSelectedWeek(String(firstAvailable));
      }
    }
  }, [existingWeekNumbers, selectedWeek, isEditing]);

  // --- Handlers ---
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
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
      weekNumber: Number(selectedWeek),
      title: title.trim(),
      prizeDescription: description.trim(),
      valueInNzd: Number(valueInNzd),
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      isMajorGiveaway: false,
    };

    formData.append('data', JSON.stringify(payload));
    if (imageFile) {
      formData.append('image', imageFile);
    }

    if (isEditing && selectedGiveawayId) {
      await toast.promise(updateGiveaway({ id: selectedGiveawayId, body: formData }).unwrap(), {
        loading: `Updating Week ${selectedWeek} details...`,
        success: () => {
          resetForm();
          return `Week ${selectedWeek} giveaway updated successfully!`;
        },
        error: (err: any) => err?.data?.message || err?.data?.errorSources?.[0]?.message || err?.message || 'Failed to update week giveaway',
      });
    } else {
      await toast.promise(createGiveaway(formData).unwrap(), {
        loading: `Saving Week ${selectedWeek} details...`,
        success: () => {
          resetForm();
          return `Week ${selectedWeek} giveaway created successfully!`;
        },
        error: (err: any) => err?.data?.message || err?.data?.errorSources?.[0]?.message || err?.message || 'Failed to save week giveaway',
      });
    }
  };

  const handleEditGiveaway = (giveaway: any) => {
    setSelectedGiveawayId(giveaway._id);
    setSelectedWeek(giveaway.weekNumber.toString());
    setTitle(giveaway.title);
    setDescription(giveaway.prizeDescription);
    setValueInNzd(giveaway.valueInNzd.toString());
    setStartDate(new Date(giveaway.startDate).toISOString().split('T')[0]);
    setEndDate(new Date(giveaway.endDate).toISOString().split('T')[0]);
    if (giveaway.image) {
      setImagePreview(giveaway.image);
    } else {
      setImagePreview(null);
    }
    setImageFile(null);
    setIsEditing(true);
    setViewMode('form');
  };

  const resetForm = () => {
    setSelectedWeek("1");
    setTitle("");
    setDescription("");
    setValueInNzd("");
    setStartDate(todayDate);
    setEndDate(todayDate);
    setEndTime("23:59");
    setImageFile(null);
    setImagePreview(null);
    setIsEditing(false);
    setSelectedGiveawayId(null);
  };

  const handleDeclareWinner = async () => {
    if (!selectedWinner || !selectedGiveawayForWinner) {
      toast.error("Please select a member.");
      return;
    }

    await toast.promise(
      setWinner({ id: selectedGiveawayForWinner._id, winnerId: selectedWinner._id }).unwrap(),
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
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-[26px] font-extrabold text-gray-900 tracking-tight">Weekly Prize Management</h1>
          <p className="text-sm text-gray-500 font-medium">Preset all 52 weeks prizes with automatic countdown timers.</p>
        </div>
        
        {/* Toggle Button to see Saved Weeks */}
        <Button 
          onClick={() => setViewMode(viewMode === 'form' ? 'presets' : 'form')}
          variant="outline"
          className="border-[#00AAFF] text-[#00AAFF] hover:bg-blue-50 rounded-xl font-bold gap-2"
        >
          {viewMode === 'form' ? <List size={18}/> : <Edit2 size={18}/>}
          {viewMode === 'form' ? "View All Presets" : "Back to Editor"}
        </Button>
      </header>

      {viewMode === 'form' ? (
        /* --- MODE 1: FORM EDITOR --- */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            
            {/* Week Selector & Title */}
            <div className="grid grid-cols-2 gap-6">
               <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Select Week</label>
                  <div className="relative group">
                    <select 
                      value={selectedWeek}
                      onChange={(e) => setSelectedWeek(e.target.value)}
                      className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl appearance-none outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-bold text-gray-600 cursor-pointer"
                    >
                      {Array.from({ length: 52 }).map((_, i) => {
                        const weekNumber = i + 1;
                        const isSaved = existingWeekNumbers.has(weekNumber);
                        return (
                          <option key={weekNumber} value={weekNumber} disabled={isSaved}>
                            Week {weekNumber}{isSaved ? " (Saved)" : ""}
                          </option>
                        );
                      })}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                  </div>
               </div>
               <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Grand Winter Prize"
                    className="w-full h-11 px-4 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-medium"
                  />
               </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter prize details..."
                className="w-full h-32 p-4 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-medium resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Value ($)</label>
                <input
                  type="number"
                  value={valueInNzd}
                  onChange={(e) => setValueInNzd(e.target.value)}
                  placeholder="e.g. 2500"
                  className="w-full h-11 px-4 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full h-11 px-4 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-bold text-gray-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
               <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full h-11 px-4 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-bold text-gray-600 cursor-pointer"
                  />
               </div>
               <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">End Time (Automatic Countdown)</label>
                  <input 
                    type="time" 
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full h-11 px-4 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-bold text-gray-600 cursor-pointer" 
                  />
               </div>
            </div>

            <Button
              onClick={handleSave}
              disabled={isCreating || isUpdating}
              className="bg-[#00AAFF] hover:bg-[#0099EE] gap-2 h-12 px-10 rounded-xl text-white font-black border-none shadow-lg shadow-blue-400/20 active:scale-95 transition-all disabled:opacity-50"
            >
              {isCreating || isUpdating ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
              {isCreating || isUpdating ? `${isEditing ? 'Updating' : 'Saving'} Week ${selectedWeek}...` : isEditing ? `Update Week ${selectedWeek} Details` : `Save Week ${selectedWeek} Details`}
            </Button>
          </div>

          {/* Right Side: Mobile Screen Live Preview */}
          <div className="lg:col-span-5 space-y-6">
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
            <WeeklyPrizeMobilePreview
              selectedWeek={selectedWeek}
              title={title}
              description={description}
              endDate={endDate}
              endTime={endTime}
              imagePreview={imagePreview}
              onFileSelectClick={() => fileInputRef.current?.click()}
              onRemoveImage={() => {
                setImageFile(null);
                setImagePreview(null);
              }}
            />
          </div>
        </div>
      ) : (
        /* --- MODE 2: PRESET OVERVIEW (SAVED WEEKS) --- */
        <div className="bg-[#EBF5FF] p-8 rounded-[32px] border border-blue-50 min-h-[500px] animate-in zoom-in-95 duration-300">
           <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-black text-gray-800">Presetted Weeks Overview</h2>
              <span className="bg-white px-4 py-1.5 rounded-full text-xs font-bold text-[#00AAFF] shadow-sm border border-blue-100">
                Total Set: {existingWeekNumbers.size} / 52
              </span>
           </div>

           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 52 }).map((_, i) => {
                const weekNum = i + 1;
                const isSaved = existingWeekNumbers.has(weekNum);
                const giveaway = giveawayMap.get(weekNum);
                const hasWinner = giveaway?.winner;
                return (
                  <div 
                    key={weekNum}
                    className={cn(
                      "p-5 rounded-2xl border transition-all flex flex-col items-center justify-center gap-3 relative group",
                      isSaved 
                        ? "bg-white border-blue-200 shadow-md shadow-blue-100/50" 
                        : "bg-white/40 border-gray-100 opacity-60 grayscale grayscale-50"
                    )}
                  >
                    <span className={cn("text-xs font-black uppercase tracking-widest", isSaved ? "text-[#00AAFF]" : "text-gray-400")}>Week</span>
                    <span className={cn("text-3xl font-black", isSaved ? "text-gray-800" : "text-gray-300")}>{weekNum}</span>
                    
                    {hasWinner && <div className="text-center mt-1">
                      <p className="text-xs text-gray-600 font-bold">Winner: {giveaway.winner.fullName || (giveaway.winner.firstName + ' ' + giveaway.winner.lastName).trim()}</p>
                    </div>}
                    
                    <div className="flex gap-2 mt-2">
                      {isSaved ? (
                        <>
                          <button 
                            onClick={() => { handleEditGiveaway(giveaway); }}
                            className="bg-blue-50 text-[#00AAFF] p-2 rounded-lg hover:bg-[#00AAFF] hover:text-white transition-all shadow-sm"
                            title="Edit"
                          >
                            <Edit2 size={16} />
                          </button>
                          {!hasWinner && (
                            <button 
                              onClick={() => { setSelectedGiveawayForWinner(giveaway); setWinnerSearchModalOpen(true); }}
                              className="bg-yellow-50 text-yellow-500 p-2 rounded-lg hover:bg-yellow-500 hover:text-white transition-all shadow-sm"
                              title="Declare Winner"
                            >
                              <Trophy size={16} />
                            </button>
                          )}
                        </>
                      ) : (
                        <button 
                          onClick={() => { setSelectedWeek(weekNum.toString()); setViewMode('form'); resetForm(); }}
                          className="mt-2 bg-gray-100 text-gray-400 p-2 rounded-lg hover:bg-gray-200"
                        >
                          <Plus size={16} />
                        </button>
                      )}
                    </div>

                    {isSaved && <CheckCircle className="absolute top-2 right-2 text-green-400" size={14} />}
                  </div>
                );
              })}
           </div>

           {/* Declare Winner Modal */}
           {winnerSearchModalOpen && (
             <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 rounded-2xl">
               <div className="bg-white rounded-[32px] shadow-xl p-8 w-full max-w-md max-h-[80vh] overflow-y-auto">
                 <div className="flex justify-between items-center mb-6">
                   <h2 className="text-xl font-black text-gray-800">Declare Winner - Week {selectedGiveawayForWinner?.weekNumber}</h2>
                   <button onClick={() => { setWinnerSearchModalOpen(false); setWinnerSearch(""); setSelectedWinner(null); }} className="text-gray-400 hover:text-gray-600">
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
                             <p className="font-bold text-gray-800">{member.fullName || `${member.firstName} ${member.lastName}`.trim()}</p>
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
                       <p className="font-black text-gray-800">{selectedWinner.fullName || `${selectedWinner.firstName} ${selectedWinner.lastName}`.trim()}</p>
                     </div>
                   )}

                   <div className="flex gap-2 pt-4">
                     <Button 
                       onClick={() => { setWinnerSearchModalOpen(false); setWinnerSearch(""); setSelectedWinner(null); }}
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
      )}
    </div>
  );
};

// Helper Icon for Mode 2
const Plus = ({ size, className }: any) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;

export default WeeklyPrizePage;