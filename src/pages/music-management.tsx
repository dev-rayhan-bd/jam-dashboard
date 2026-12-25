import { useState, useRef, useEffect } from "react";
import { 
  useGetMusicLibraryQuery, 
  useGetCategoriesQuery, 
  useUploadMusicMutation, 
  useDeleteMusicMutation, 
  useToggleFavoriteMutation
} from "@/redux/features/music/musicApi";
import type { TMusic } from "@/redux/features/music/musicApi";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Play, Pause, Heart, Trash2, Search, Upload, Loader2, X, 
  Volume2, VolumeX, SkipBack, SkipForward, Disc, ChevronDown, Check
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const MusicManagement = () => {
  // Queries & Mutations
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [page, setPage] = useState(1);
  const limit = 8;

  const queryCategory = category === "All" ? undefined : category;
  const { data, isLoading } = useGetMusicLibraryQuery({
    searchTerm: searchTerm || undefined,
    category: queryCategory,
    page,
    limit
  });
  
  const { data: categoriesData } = useGetCategoriesQuery();
  const [uploadMusic, { isLoading: isUploading }] = useUploadMusicMutation();
  const [deleteMusic] = useDeleteMusicMutation();
  const [toggleFavorite] = useToggleFavoriteMutation();

  const tracks = data?.data?.result ?? [];
  const meta = data?.data?.meta;
  const categories = ["All", ...(categoriesData?.data ?? [])];

  // Dropdown filter state
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dropdownSearch, setDropdownSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const filteredCategories = categories.filter(c => 
    c.toLowerCase().includes(dropdownSearch.toLowerCase())
  );

  // Click outside listener for dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Upload modal state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadCategory, setUploadCategory] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  // Audio Player State
  const [currentTrack, setCurrentTrack] = useState<TMusic | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const uploadFileInputRef = useRef<HTMLInputElement>(null);

  // Initialize and handle Audio instance
  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    const handleError = () => {
      toast.error("Failed to load audio file or link is invalid.");
      setIsPlaying(false);
    };

    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    return () => {
      audio.pause();
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
    };
  }, []);

  // Update audio source when track changes
  useEffect(() => {
    if (audioRef.current && currentTrack) {
      audioRef.current.src = currentTrack.audioUrl;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch(() => {
          setIsPlaying(false);
        });
      }
    }
  }, [currentTrack]);

  // Handle Play/Pause toggling
  useEffect(() => {
    if (audioRef.current && currentTrack) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Handle volume & mute changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const handlePlayPause = (track: TMusic) => {
    if (currentTrack?._id === track._id) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentTrack(track);
      setIsPlaying(true);
    }
  };

  const handleSeek = (value: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value;
      setCurrentTime(value);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  // Upload music handler
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle || !uploadCategory || !uploadFile) {
      return toast.error("Please fill in all fields and select a file");
    }

    const formData = new FormData();
    formData.append("data", JSON.stringify({ title: uploadTitle, category: uploadCategory }));
    formData.append("audio", uploadFile);

    const toastId = toast.loading("Uploading track...");

    try {
      // Simulate progress updates on toast (optional aesthetic)
      let progress = 10;
      const interval = setInterval(() => {
        if (progress < 90) {
          progress += 15;
          toast.loading(`Uploading track... ${progress}%`, { id: toastId });
        }
      }, 300);

      await uploadMusic(formData).unwrap();
      clearInterval(interval);

      toast.success("Track uploaded successfully!", { id: toastId });
      setIsUploadOpen(false);
      setUploadTitle("");
      setUploadCategory("");
      setUploadFile(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to upload music", { id: toastId });
    }
  };

  // Delete handler
  const handleDelete = (id: string) => {
    toast("Are you sure you want to delete this track?", {
      action: {
        label: "Delete",
        onClick: async () => {
          try {
            await toast.promise(deleteMusic(id).unwrap(), {
              loading: "Deleting track...",
              success: "Track deleted successfully!",
              error: "Failed to delete track."
            });
            if (currentTrack?._id === id) {
              setIsPlaying(false);
              setCurrentTrack(null);
            }
          } catch (err) {
            console.error(err);
          }
        }
      }
    });
  };

  // Favorite toggle handler with optimistic immediate UI response
  const handleFavorite = async (id: string) => {
    try {
      await toggleFavorite(id).unwrap();
    } catch (err) {
      toast.error("Failed to update favorite status");
    }
  };

  return (
    <div className="pb-36 animate-in fade-in duration-500">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-[28px] font-black text-gray-900 tracking-tight">Music Library</h1>
          <p className="text-sm text-gray-500 font-medium">Manage ambient dashboard audio tracks and favorites.</p>
        </div>
        <button 
          onClick={() => setIsUploadOpen(true)}
          className="bg-[#00AAFF] hover:bg-[#0099EE] text-white rounded-xl font-bold h-11 px-6 active:scale-95 transition-all shadow-md shadow-blue-100 flex items-center gap-2"
        >
          <Upload size={16}/> Upload New Music
        </button>
      </header>

      {/* Search & Categories Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 mb-8 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 shadow-sm">
         <div className="relative" ref={dropdownRef}>
           <button
             type="button"
             onClick={() => setIsDropdownOpen(!isDropdownOpen)}
             className="h-11 px-5 border border-gray-200 rounded-xl flex items-center justify-between gap-3 bg-white font-bold text-xs uppercase tracking-wider text-gray-700 hover:bg-gray-50 transition-all focus:ring-4 focus:ring-blue-100 min-w-[200px] shadow-sm"
           >
             <span>{category === "All" ? "All Categories" : category}</span>
             <ChevronDown size={14} className={cn("text-gray-400 transition-transform duration-200", isDropdownOpen && "rotate-180")}/>
           </button>

           {isDropdownOpen && (
             <div className="absolute left-0 mt-2 w-64 bg-white border border-gray-100 rounded-2xl shadow-xl z-[110] p-2 animate-in fade-in slide-in-from-top-2 duration-200">
               {/* Search categories */}
               <div className="relative mb-2">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={12}/>
                 <input
                   value={dropdownSearch}
                   onChange={(e) => setDropdownSearch(e.target.value)}
                   placeholder="Filter categories..."
                   className="w-full pl-8 pr-3 h-9 text-xs border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 font-bold text-gray-700"
                 />
               </div>

               {/* Scrollable list */}
               <div className="max-h-48 overflow-y-auto space-y-0.5 custom-scrollbar">
                 {filteredCategories.map(c => {
                   const isSelected = category === c;
                   return (
                     <button
                       key={c}
                       type="button"
                       onClick={() => {
                         setCategory(c);
                         setPage(1);
                         setIsDropdownOpen(false);
                         setDropdownSearch("");
                       }}
                       className={cn(
                         "w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-between",
                         isSelected 
                           ? "bg-[#00AAFF] text-white shadow-md shadow-blue-100" 
                           : "text-gray-600 hover:bg-gray-50"
                       )}
                     >
                       <span>{c === "All" ? "All Categories" : c}</span>
                       {isSelected && <Check size={12}/>}
                     </button>
                   );
                 })}
                 {filteredCategories.length === 0 && (
                   <div className="text-center py-4 text-xs text-gray-300 italic font-bold">No categories found</div>
                 )}
               </div>
             </div>
           )}
         </div>
         <div className="relative">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16}/>
           <input 
             value={searchTerm}
             onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
             placeholder="Search track title..." 
             className="pl-10 h-11 border rounded-xl outline-none focus:ring-4 focus:ring-blue-100 font-bold text-gray-700 w-full md:w-64" 
           />
         </div>
      </div>

      {/* Tracks Table */}
      <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-[#EBF5FF]">
            <TableRow className="border-none">
              <TableHead className="w-16 px-6 py-5 text-center font-black text-gray-500 uppercase text-[10px] tracking-widest"></TableHead>
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Title</TableHead>
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Category</TableHead>
              <TableHead className="px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest">Created At</TableHead>
              <TableHead className="w-24 px-6 py-5 font-black text-gray-500 uppercase text-[10px] tracking-widest text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-20">
                  <Loader2 className="animate-spin inline mr-2 text-[#00AAFF]"/>
                  <span className="font-bold text-gray-400">Loading music library...</span>
                </TableCell>
              </TableRow>
            ) : tracks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-20 font-bold text-gray-300 italic">
                  No tracks found in library.
                </TableCell>
              </TableRow>
            ) : (
              tracks.map((track) => {
                const isCurrentPlaying = currentTrack?._id === track._id && isPlaying;
                return (
                  <TableRow key={track._id} className={cn("hover:bg-blue-50/10 transition-all group", isCurrentPlaying && "bg-blue-50/20")}>
                    <TableCell className="px-6 py-4 text-center">
                      <button 
                        onClick={() => handlePlayPause(track)}
                        className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                          isCurrentPlaying ? "bg-[#00AAFF] text-white" : "bg-blue-50 text-[#00AAFF] hover:bg-[#00AAFF] hover:text-white"
                        )}
                      >
                        {isCurrentPlaying ? <Pause size={16}/> : <Play size={16} className="ml-0.5"/>}
                      </button>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <span className="font-black text-gray-800 text-sm">{track.title}</span>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <span className="px-3 py-1.5 bg-gray-50 rounded-lg text-xs font-bold text-gray-500 border border-gray-100 uppercase tracking-wider">{track.category}</span>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-xs font-medium text-gray-400">
                      {track.createdAt ? new Date(track.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric", month: "short", year: "numeric"
                      }) : "N/A"}
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex justify-center items-center gap-3">
                        <button 
                          onClick={() => handleFavorite(track._id)}
                          className={cn(
                            "p-2 rounded-lg transition-all border shadow-sm",
                            track.isFavorite 
                              ? "bg-red-50 border-red-100 text-red-500" 
                              : "bg-gray-50 border-gray-100 text-gray-400 hover:text-red-400"
                          )}
                          title={track.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                        >
                          <Heart size={14} fill={track.isFavorite ? "currentColor" : "none"}/>
                        </button>
                        <button 
                          onClick={() => handleDelete(track._id)}
                          className="p-2 bg-red-50 border border-red-100 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-all shadow-sm"
                          title="Delete Track"
                        >
                          <Trash2 size={14}/>
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {meta && meta.totalPage > 1 && (
        <div className="mt-6 flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400">
            Showing {(page - 1) * limit + 1} to {Math.min(page * limit, meta.total)} of {meta.total} tracks
          </p>
          <div className="flex gap-2">
            <button 
              disabled={page <= 1}
              onClick={() => setPage(prev => prev - 1)}
              className="px-4 py-2 border rounded-xl text-xs font-black uppercase text-gray-500 disabled:opacity-50 hover:bg-gray-50 transition-all"
            >
              Previous
            </button>
            <button 
              disabled={page >= meta.totalPage}
              onClick={() => setPage(prev => prev + 1)}
              className="px-4 py-2 border rounded-xl text-xs font-black uppercase text-gray-500 disabled:opacity-50 hover:bg-gray-50 transition-all"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Audio Player Sticky Bar */}
      {currentTrack && (
        <div className="fixed bottom-6 left-72 right-6 bg-white/80 backdrop-blur-md border border-blue-50/50 p-4 rounded-[28px] shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4 z-[99] animate-in slide-in-from-bottom duration-500">
          <div className="flex items-center gap-4 w-full md:w-1/4">
            <div className={cn("p-3 bg-blue-50 rounded-2xl text-[#00AAFF]", isPlaying && "animate-spin [animation-duration:8s]")}>
              <Disc size={24}/>
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-black text-gray-800 truncate">{currentTrack.title}</p>
              <p className="text-[10px] font-black text-[#00AAFF] uppercase tracking-wider">{currentTrack.category}</p>
            </div>
          </div>

          {/* Player controls */}
          <div className="flex flex-col items-center gap-2 w-full md:w-2/4">
            <div className="flex items-center gap-4">
              <button className="text-gray-300 hover:text-gray-600 transition-all" disabled><SkipBack size={18}/></button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-12 h-12 bg-[#00AAFF] hover:bg-[#0099EE] text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-100 transition-all"
              >
                {isPlaying ? <Pause size={20}/> : <Play size={20} className="ml-1"/>}
              </button>
              <button className="text-gray-300 hover:text-gray-600 transition-all" disabled><SkipForward size={18}/></button>
            </div>
            
            {/* Timeline Slider */}
            <div className="flex items-center gap-3 w-full">
              <span className="text-[10px] font-bold text-gray-400 w-10 text-right">{formatTime(currentTime)}</span>
              <input 
                type="range"
                min={0}
                max={duration || 0}
                value={currentTime}
                onChange={(e) => handleSeek(Number(e.target.value))}
                className="flex-1 h-1.5 rounded-lg bg-gray-100 accent-[#00AAFF] cursor-pointer outline-none"
              />
              <span className="text-[10px] font-bold text-gray-400 w-10">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-3 w-full md:w-1/4 justify-end">
            <button 
              onClick={() => setIsMuted(!isMuted)} 
              className="text-gray-400 hover:text-[#00AAFF] transition-all"
            >
              {isMuted || volume === 0 ? <VolumeX size={18}/> : <Volume2 size={18}/>}
            </button>
            <input 
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(Number(e.target.value));
                setIsMuted(false);
              }}
              className="w-24 h-1.5 rounded-lg bg-gray-100 accent-[#00AAFF] cursor-pointer outline-none"
            />
            <button 
              onClick={() => {
                setIsPlaying(false);
                setCurrentTrack(null);
              }}
              className="p-1 text-gray-300 hover:text-gray-500 hover:bg-gray-50 rounded-full transition-all ml-2"
              title="Close Player"
            >
              <X size={16}/>
            </button>
          </div>
        </div>
      )}

      {/* Upload Music Modal Overlay */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsUploadOpen(false)}/>
          
          <div className="relative bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            {/* Modal Header */}
            <div className="bg-[#00AAFF] p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-xl"><Upload size={18}/></div>
                <h3 className="text-lg font-black italic tracking-tight">Upload New Track</h3>
              </div>
              <button onClick={() => setIsUploadOpen(false)} className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-all">
                <X size={16} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Track Title</label>
                <input 
                  required
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g. Moonlight Sonata" 
                  className="w-full h-11 px-4 border rounded-xl outline-none focus:ring-4 focus:ring-blue-100 font-bold text-gray-700"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Category</label>
                <div className="relative">
                  <input 
                    required
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value)}
                    placeholder="e.g. Lo-Fi, Rock, Jazz" 
                    list="existing-categories"
                    className="w-full h-11 px-4 border rounded-xl outline-none focus:ring-4 focus:ring-blue-100 font-bold text-gray-700"
                  />
                  <datalist id="existing-categories">
                    {categories.filter(c => c !== "All").map(c => <option key={c} value={c}/>)}
                  </datalist>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Audio File</label>
                <input 
                  type="file"
                  required
                  ref={uploadFileInputRef}
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  accept="audio/*"
                  className="hidden"
                />
                <div 
                  onClick={() => uploadFileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 hover:border-[#00AAFF] rounded-2xl p-6 text-center cursor-pointer transition-all bg-gray-50 flex flex-col items-center justify-center gap-2 group"
                >
                  <Disc size={32} className="text-gray-300 group-hover:text-[#00AAFF] transition-all"/>
                  {uploadFile ? (
                    <div>
                      <p className="text-xs font-black text-gray-700">{uploadFile.name}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">{(uploadFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-bold text-gray-500">Click to browse audio files</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">Supports MP3, WAV, M4A, etc.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="flex-1 h-11 border rounded-xl font-bold text-xs uppercase tracking-wider text-gray-400 hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isUploading}
                  className="flex-1 bg-[#00AAFF] hover:bg-[#0099EE] disabled:bg-gray-100 disabled:text-gray-300 text-white rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-100"
                >
                  {isUploading ? <Loader2 className="animate-spin" size={16}/> : <Upload size={16}/>}
                  {isUploading ? "Uploading..." : "Upload Track"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MusicManagement;
