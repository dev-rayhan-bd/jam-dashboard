import { useState, useRef, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Trash2,
  Eye,
  Music,
  Sparkles,
  Video,
  Image as ImageIcon,
  Crown,
  Heart,
  Clock,
  Volume2,
  VolumeX,
  X,
  Upload,
  Check,
  Megaphone,
  Layers,
  ChevronDown,
  Play,
  Pause,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  useGetAnnouncementsQuery,
  useCreateAnnouncementMutation,
  useDeleteAnnouncementMutation,
  type TAnnouncement
} from "@/redux/features/announcement/announcementApi";
import { useLazyGetMusicLibraryQuery, type TMusic } from "@/redux/features/music/musicApi";

// --- CUSTOM SCROLLABLE & SEARCHABLE MUSIC SELECTOR COMPONENT ---
interface MusicSelectDropdownProps {
  selectedMusicId: string;
  onSelectMusic: (music: TMusic | null) => void;
}

function MusicSelectDropdown({ selectedMusicId, onSelectMusic }: MusicSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [musicList, setMusicList] = useState<TMusic[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [selectedMusic, setSelectedMusic] = useState<TMusic | null>(null);

  // Audio preview state inside dropdown
  const [previewingAudioUrl, setPreviewingAudioUrl] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [triggerFetchMusic, { isFetching }] = useLazyGetMusicLibraryQuery();

  // Load music function
  const fetchMusic = useCallback(async (targetPage: number, search: string, append = false) => {
    try {
      const res = await triggerFetchMusic({
        page: targetPage,
        limit: 15,
        searchTerm: search.trim() || undefined,
      }).unwrap();

      const newResult = res?.data?.result || [];
      const meta = res?.data?.meta;

      if (append) {
        setMusicList((prev) => {
          const existingIds = new Set(prev.map((m) => m._id));
          const filteredNew = newResult.filter((m) => !existingIds.has(m._id));
          return [...prev, ...filteredNew];
        });
      } else {
        setMusicList(newResult);
      }

      if (meta) {
        setHasMore(targetPage < meta.totalPage);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Failed to fetch music library:", err);
    }
  }, [triggerFetchMusic]);

  // Initial load when dropdown opens or search changes
  useEffect(() => {
    if (isOpen) {
      setPage(1);
      fetchMusic(1, searchTerm, false);
    }
  }, [isOpen, searchTerm, fetchMusic]);

  // Handle Scroll to Load More
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (isFetching || !hasMore) return;
    const target = e.currentTarget;
    const { scrollTop, scrollHeight, clientHeight } = target;

    // Trigger load when within 50px of the bottom
    if (scrollHeight - scrollTop - clientHeight < 50) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchMusic(nextPage, searchTerm, true);
    }
  };

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sync selected music label if ID matches
  useEffect(() => {
    if (!selectedMusicId) {
      setSelectedMusic(null);
    } else if (selectedMusic && selectedMusic._id !== selectedMusicId) {
      const found = musicList.find((m) => m._id === selectedMusicId);
      if (found) setSelectedMusic(found);
    }
  }, [selectedMusicId, selectedMusic, musicList]);

  // Toggle audio preview
  const togglePreview = (e: React.MouseEvent, url: string) => {
    e.stopPropagation();
    if (previewingAudioUrl === url) {
      if (previewAudioRef.current) previewAudioRef.current.pause();
      setPreviewingAudioUrl(null);
    } else {
      if (previewAudioRef.current) previewAudioRef.current.pause();
      setPreviewingAudioUrl(url);
      const audio = new Audio(url);
      previewAudioRef.current = audio;
      audio.play().catch(() => { });
      audio.onended = () => setPreviewingAudioUrl(null);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-5 py-3.5 bg-[#F8FAFF] border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 flex items-center justify-between cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all shadow-sm"
      >
        <div className="flex items-center gap-3 truncate">
          <Music size={18} className={selectedMusic ? "text-blue-600" : "text-gray-400"} />
          <span className="truncate">
            {selectedMusic ? `${selectedMusic.title} (${selectedMusic.category || "General"})` : "No Music Attached"}
          </span>
        </div>
        <ChevronDown size={18} className={cn("text-gray-400 transition-transform duration-200", isOpen && "rotate-180")} />
      </div>

      {/* Popover Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 right-0 bottom-full mb-3 bg-white rounded-2xl border border-gray-100 shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.1)] z-50 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200 origin-bottom">

          {/* Search Box inside Popover */}
          <div className="p-4 border-b border-gray-100 bg-gray-50/50 relative">
            <Search size={18} className="absolute left-8 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search music by title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all shadow-sm"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* Scrollable Track List Container */}
          <div
            ref={listRef}
            onScroll={handleScroll}
            className="max-h-[300px] overflow-y-auto overscroll-contain divide-y divide-gray-50"
          >
            {/* "No Music" option */}
            <div
              onClick={() => {
                onSelectMusic(null);
                setSelectedMusic(null);
                setIsOpen(false);
              }}
              className={cn(
                "px-5 py-4 text-sm font-bold cursor-pointer hover:bg-blue-50/70 transition-colors flex items-center justify-between",
                !selectedMusicId ? "bg-blue-50 text-blue-600" : "text-gray-600"
              )}
            >
              <span className="flex items-center gap-2">🚫 No Music Attached</span>
              {!selectedMusicId && <Check size={18} className="text-blue-600" />}
            </div>

            {/* Render fetched music items */}
            {musicList.map((m) => {
              const isSelected = selectedMusicId === m._id;
              const isPlayingThis = previewingAudioUrl === m.audioUrl;

              return (
                <div
                  key={m._id}
                  onClick={() => {
                    onSelectMusic(m);
                    setSelectedMusic(m);
                    setIsOpen(false);
                    if (previewAudioRef.current) previewAudioRef.current.pause();
                    setPreviewingAudioUrl(null);
                  }}
                  className={cn(
                    "px-5 py-3.5 text-sm font-semibold cursor-pointer hover:bg-blue-50/70 transition-colors flex items-center justify-between group",
                    isSelected ? "bg-blue-50 text-blue-600 font-bold" : "text-gray-700"
                  )}
                >
                  <div className="flex items-center gap-3.5 truncate">
                    <button
                      type="button"
                      onClick={(e) => togglePreview(e, m.audioUrl)}
                      className={cn(
                        "p-2 rounded-full transition-all shrink-0 flex items-center justify-center",
                        isPlayingThis ? "bg-blue-600 text-white shadow-md shadow-blue-200 scale-105" : "bg-gray-100 text-gray-500 hover:bg-blue-100 hover:text-blue-600"
                      )}
                      title={isPlayingThis ? "Pause Preview" : "Play Preview"}
                    >
                      {isPlayingThis ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
                    </button>
                    <div className="truncate">
                      <p className="truncate text-gray-800 font-bold text-[13px]">{m.title}</p>
                      <p className="text-[11px] text-gray-400 font-medium mt-0.5">{m.category || "General"}</p>
                    </div>
                  </div>

                  {isSelected && <Check size={18} className="text-blue-600 shrink-0" />}
                </div>
              );
            })}

            {/* Loading & Infinite Scroll Indicator */}
            {isFetching && (
              <div className="py-4 text-center text-sm font-semibold text-blue-500 flex items-center justify-center gap-2 bg-blue-50/30">
                <Loader2 size={16} className="animate-spin" /> Loading more music...
              </div>
            )}

            {!isFetching && musicList.length === 0 && (
              <div className="p-8 text-center text-sm text-gray-400 font-medium">
                No music found matching "{searchTerm}"
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// --- MAIN ANNOUNCEMENT PAGE COMPONENT ---
export default function AnnouncementManagementPage() {
  const { data: announcementData, isLoading, isError } = useGetAnnouncementsQuery();
  const [createAnnouncement, { isLoading: isCreating }] = useCreateAnnouncementMutation();
  const [deleteAnnouncement, { isLoading: isDeleting }] = useDeleteAnnouncementMutation();

  // Modals & Active Story State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [previewStory, setPreviewStory] = useState<TAnnouncement | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Create Form State
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string>("");
  const [contentType, setContentType] = useState<"image" | "video">("image");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [selectedMusic, setSelectedMusic] = useState<TMusic | null>(null);

  // Image Filter Editor State
  const [isImageEditorOpen, setIsImageEditorOpen] = useState(false);
  const [rawImageUrl, setRawImageUrl] = useState("");
  const [rawImageFile, setRawImageFile] = useState<File | null>(null);
  const [selectedFilter, setSelectedFilter] = useState("none");
  const [isSavingFilter, setIsSavingFilter] = useState(false);
  const filterCanvasRef = useRef<HTMLCanvasElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Audio Playback inside Viewer Modal
  const [isPlayingAudio, setIsPlayingAudio] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // CSS filter map
  const IMAGE_FILTERS: { id: string; label: string; css: string }[] = [
    { id: "none", label: "Original", css: "none" },
    { id: "grayscale", label: "Grayscale", css: "grayscale(100%)" },
    { id: "sepia", label: "Sepia", css: "sepia(80%)" },
    { id: "vivid", label: "Vivid", css: "saturate(180%) contrast(110%)" },
    { id: "cool", label: "Cool", css: "hue-rotate(30deg) saturate(120%)" },
    { id: "warm", label: "Warm", css: "sepia(30%) saturate(150%) brightness(105%)" },
    { id: "fade", label: "Fade", css: "opacity(80%) saturate(60%) brightness(110%)" },
    { id: "dramatic", label: "Dramatic", css: "contrast(140%) brightness(90%) saturate(80%)" },
    { id: "vintage", label: "Vintage", css: "sepia(50%) contrast(90%) brightness(95%) saturate(70%)" },
    { id: "bloom", label: "Bloom", css: "brightness(115%) saturate(130%) blur(0.3px)" },
    { id: "noir", label: "Noir", css: "grayscale(100%) contrast(150%) brightness(85%)" },
    { id: "golden", label: "Golden", css: "sepia(40%) brightness(110%) saturate(140%) hue-rotate(-10deg)" },
  ];

  // Handle media selection
  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      toast.error("File size exceeds 50MB limit!");
      return;
    }

    const isVideo = file.type.startsWith("video/");
    setContentType(isVideo ? "video" : "image");

    if (isVideo) {
      setMediaFile(file);
      setMediaPreview(URL.createObjectURL(file));
      toast.success("Video selected for story!");
    } else {
      setRawImageFile(file);
      setRawImageUrl(URL.createObjectURL(file));
      setSelectedFilter("none");
      setIsImageEditorOpen(true);
    }
  };

  // Apply filter via canvas and export as File
  const handleApplyFilter = async () => {
    if (!rawImageFile || !rawImageUrl) return;
    setIsSavingFilter(true);
    try {
      const filterDef = IMAGE_FILTERS.find(f => f.id === selectedFilter);
      const filterCss = filterDef?.css || "none";

      if (filterCss === "none") {
        // No filter, use raw file directly
        setMediaFile(rawImageFile);
        setMediaPreview(rawImageUrl);
        setIsImageEditorOpen(false);
        toast.success("Image selected!");
        return;
      }

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = rawImageUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
      });

      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.filter = filterCss;
      ctx.drawImage(img, 0, 0);

      canvas.toBlob((blob) => {
        if (!blob) {
          toast.error("Failed to apply filter");
          setIsSavingFilter(false);
          return;
        }
        const editedFile = new File([blob], rawImageFile.name, { type: "image/png" });
        const previewUrl = URL.createObjectURL(blob);
        setMediaFile(editedFile);
        setMediaPreview(previewUrl);
        setIsImageEditorOpen(false);
        setIsSavingFilter(false);
        toast.success(`Filter "${filterDef?.label}" applied!`);
      }, "image/png", 0.95);
    } catch (err) {
      console.error(err);
      toast.error("Failed to process image filter");
      setIsSavingFilter(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setMediaFile(null);
    setMediaPreview("");
    setContentType("image");
    setTitle("");
    setCaption("");
    setIsPremium(false);
    setSelectedMusic(null);
    setIsImageEditorOpen(false);
    setRawImageUrl("");
    setRawImageFile(null);
    setSelectedFilter("none");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Create Announcement Story Handler
  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!mediaFile) {
      toast.error("Please upload an image or video file!");
      return;
    }
    if (!title.trim()) {
      toast.error("Please provide a story title!");
      return;
    }

    const formData = new FormData();
    formData.append("content", mediaFile);

    const jsonPayload = {
      contentType,
      title: title.trim(),
      caption: caption.trim(),
      isPremium,
      ...(selectedMusic ? { music: selectedMusic._id } : {}),
    };

    formData.append("data", JSON.stringify(jsonPayload));

    try {
      const res = await createAnnouncement(formData).unwrap();
      if (res.success) {
        toast.success(res.message || "Announcement story posted successfully!");
        setIsCreateOpen(false);
        resetForm();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to post announcement story!");
    }
  };

  // Delete Announcement Story Handler
  const handleDeleteStory = async (id: string) => {
    try {
      const res = await deleteAnnouncement(id).unwrap();
      if (res.success) {
        toast.success("Announcement story deleted!");
        setDeleteId(null);
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete story!");
    }
  };

  // Announcements list
  const announcements: TAnnouncement[] = (announcementData?.data || []).filter((item) => !item.isDeleted);

  // Calculate stats
  const totalStories = announcements.length;
  const totalHearts = announcements.reduce((acc, curr) => acc + (curr.heartCount || 0), 0);
  const imageCount = announcements.filter((i) => i.contentType === "image").length;
  const videoCount = announcements.filter((i) => i.contentType === "video").length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-16">
      {/* --- Top Banner & Header --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 p-8 rounded-3xl text-white shadow-xl shadow-blue-500/10 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 flex items-center pr-10 pointer-events-none">
          <Megaphone size={280} />
        </div>

        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider">
            <Sparkles size={14} className="text-yellow-300 animate-pulse" /> Admin Feature
          </div>
          <h1 className="text-3xl font-black tracking-tight">Announcement Stories</h1>
          <p className="text-blue-100 text-sm max-w-xl font-medium">
            Broadcast interactive announcement stories with background music and video overlays for your Syndicate members.
          </p>
        </div>

        <Button
          onClick={() => setIsCreateOpen(true)}
          className="z-10 bg-white text-blue-600 hover:bg-blue-50 h-13 px-6 rounded-2xl font-black text-sm shadow-lg hover:scale-105 transition-all flex items-center gap-2 shrink-0 border-0 cursor-pointer"
        >
          <Plus size={20} strokeWidth={3} />
          Create Announcement
        </Button>
      </div>

      {/* --- Stats Cards Grid --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-blue-50 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-blue-50 rounded-xl text-blue-600">
            <Layers size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-gray-400 tracking-wider">Active Stories</p>
            <h3 className="text-2xl font-black text-gray-800">{totalStories}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-blue-50 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-pink-50 rounded-xl text-pink-500">
            <Heart size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-gray-400 tracking-wider">Heart Reactions</p>
            <h3 className="text-2xl font-black text-gray-800">{totalHearts}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-blue-50 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-amber-50 rounded-xl text-amber-500">
            <ImageIcon size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-gray-400 tracking-wider">Images / Videos</p>
            <h3 className="text-2xl font-black text-gray-800">{imageCount} <span className="text-sm font-semibold text-gray-400">/ {videoCount}</span></h3>
          </div>
        </div>

        {/* <div className="bg-white p-6 rounded-2xl border border-blue-50 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-purple-50 rounded-xl text-purple-600">
            <Music size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-gray-400 tracking-wider">Music Track Integration</p>
            <h3 className="text-2xl font-black text-gray-800">Infinite Load</h3>
          </div>
        </div> */}
      </div>

      {/* --- Announcements Reel / Story Cards Grid --- */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[9/16] bg-gray-100 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-red-50 border border-red-200 text-red-600 p-8 rounded-2xl text-center font-semibold">
          Failed to load announcement stories. Please check server connection.
        </div>
      ) : announcements.length === 0 ? (
        <div className="bg-white border border-gray-100 p-16 rounded-3xl text-center space-y-4">
          <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto">
            <Megaphone size={32} />
          </div>
          <h3 className="text-xl font-bold text-gray-800">No Announcement Stories Found</h3>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            Get started by publishing your first announcement story for users.
          </p>
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold px-6 py-2.5"
          >
            <Plus size={18} /> Create Announcement
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {announcements.map((item) => (
            <div
              key={item._id}
              className="group relative aspect-[9/16] bg-gray-900 rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 flex flex-col justify-between"
            >
              {/* Media Content */}
              {item.contentType === "video" ? (
                <video
                  src={item.content}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                  muted
                  loop
                  playsInline
                />
              ) : (
                <img
                  src={item.content}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              )}

              {/* Gradient Overlays */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/90 pointer-events-none" />

              {/* Top Header Card Info */}
              <div className="relative p-4 flex items-center justify-between text-white z-10">
                <div className="flex items-center gap-2">
                  {item.user?.image ? (
                    <img
                      src={item.user.image}
                      alt={item.user.firstName || "Admin"}
                      className="w-8 h-8 rounded-full border-2 border-blue-400 object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">
                      A
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-bold leading-none">
                      {item.user?.firstName || "Super"} {item.user?.lastName || "Admin"}
                    </p>
                    <p className="text-[10px] text-blue-200 opacity-90">{item.timeAgo || "Active"}</p>
                  </div>
                </div>

                {item.isPremium && (
                  <span className="p-1.5 bg-amber-400/90 text-amber-950 rounded-xl shadow-sm flex items-center gap-1 text-[10px] font-black" title="Premium Story">
                    <Crown size={14} /> Premium
                  </span>
                )}
              </div>

              {/* Bottom Card Overlay */}
              <div className="relative p-5 text-white z-10 space-y-3">
                {/* Music Badge */}
                {item.music && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md text-[11px] font-semibold text-sky-300 border border-white/10">
                    <Music size={12} className="animate-spin" />
                    <span className="truncate max-w-[140px]">{item.music.title}</span>
                  </div>
                )}

                {/* Title & Caption */}
                <div>
                  <h3 className="text-base font-extrabold line-clamp-1 text-white">{item.title}</h3>
                  <p className="text-xs text-gray-200 line-clamp-2 mt-0.5 opacity-90">{item.caption}</p>
                </div>

                {/* Footer Reactions & Actions */}
                <div className="pt-2 border-t border-white/15 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-pink-400 font-bold text-xs">
                    <Heart size={15} className="fill-pink-500" />
                    <span>{item.heartCount || 0}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPreviewStory(item)}
                      className="p-2 rounded-xl bg-white/20 hover:bg-white text-white hover:text-blue-600 transition-all backdrop-blur-md cursor-pointer"
                      title="Preview Story"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => setDeleteId(item._id)}
                      className="p-2 rounded-xl bg-red-500/80 hover:bg-red-600 text-white transition-all backdrop-blur-md cursor-pointer"
                      title="Delete Announcement"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- CREATE ANNOUNCEMENT STORY MODAL --- */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 my-8">

            {/* Modal Header */}
            <div className="flex items-center justify-between px-8 py-5 border-b border-gray-100 bg-[#F8FAFF]">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-600 text-white rounded-xl">
                  <Megaphone size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-gray-900">Post Announcement Story</h2>
                  <p className="text-xs text-gray-500 font-medium">Broadcast a story-format notification to users</p>
                </div>
              </div>
              <button
                onClick={() => { setIsCreateOpen(false); resetForm(); }}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-200/50 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body - Dual Pane Layout */}
            <form onSubmit={handleCreateStory} className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">

              {/* Left Pane - Form Controls */}
              <div className="lg:col-span-7 space-y-5">

                {/* File Upload Drop Area */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-2">
                    Media File (Image / Video) *
                  </label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleMediaChange}
                    accept="image/*,video/*"
                    className="hidden"
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 min-h-[140px]",
                      mediaPreview
                        ? "border-blue-400 bg-blue-50/30"
                        : "border-gray-200 hover:border-blue-400 hover:bg-blue-50/10"
                    )}
                  >
                    {mediaPreview ? (
                      <div className="flex items-center gap-3">
                        {contentType === "video" ? (
                          <Video className="text-blue-600" size={32} />
                        ) : (
                          <ImageIcon className="text-blue-600" size={32} />
                        )}
                        <div className="text-left">
                          <p className="text-sm font-bold text-gray-800 truncate max-w-[200px]">
                            {mediaFile?.name}
                          </p>
                          <p className="text-xs text-blue-600 font-semibold uppercase">{contentType} selected</p>
                        </div>
                        <span className="text-xs bg-blue-600 text-white px-3 py-1 rounded-lg font-bold">
                          Change
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
                          <Upload size={24} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-700">Click to upload story media</p>
                          <p className="text-xs text-gray-400 font-medium">Supports JPG, PNG, WEBP, MP4, MOV (Max 50MB)</p>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Filter Studio Button — Only visible when an image is selected */}
                  {mediaPreview && contentType === "image" && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Re-open filter editor with the original raw image
                        if (rawImageUrl) {
                          setSelectedFilter("none");
                          setIsImageEditorOpen(true);
                        } else {
                          // If raw URL is gone (e.g. changed), use the current preview
                          setRawImageUrl(mediaPreview);
                          setSelectedFilter("none");
                          setIsImageEditorOpen(true);
                        }
                      }}
                      className="mt-2.5 w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-gradient-to-r from-violet-600 to-blue-600 text-white text-xs font-black rounded-xl hover:opacity-90 transition-all shadow-md shadow-blue-200 cursor-pointer"
                    >
                      <Sparkles size={14} />
                      Open Filter Studio
                    </button>
                  )}
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5">
                    Announcement Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Important Announcement"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F8FAFF] border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  />
                </div>

                {/* Caption */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5">
                    Caption
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Enter story details, message or caption..."
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F8FAFF] border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all resize-none"
                  />
                </div>

                {/* Premium Switch */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5">
                    Is Premium Story?
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsPremium(!isPremium)}
                    className={cn(
                      "w-full px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-between border transition-all cursor-pointer",
                      isPremium
                        ? "bg-amber-500 text-white border-amber-500 shadow-sm"
                        : "bg-[#F8FAFF] text-gray-600 border-gray-200"
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      <Crown size={16} /> Premium Story
                    </span>
                    <div className={cn(
                      "w-5 h-5 rounded-md flex items-center justify-center border",
                      isPremium ? "bg-white text-amber-500 border-white" : "border-gray-300 bg-white"
                    )}>
                      {isPremium && <Check size={14} strokeWidth={4} />}
                    </div>
                  </button>
                </div>

                {/* Infinite Scroll & Searchable Background Music Dropdown */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5">
                    Background Music (Optional)
                  </label>
                  <MusicSelectDropdown
                    selectedMusicId={selectedMusic?._id || ""}
                    onSelectMusic={(music) => setSelectedMusic(music)}
                  />
                </div>

                {/* Action Buttons */}
                <div className="pt-4 flex items-center justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => { setIsCreateOpen(false); resetForm(); }}
                    className="rounded-xl px-5 h-12 font-bold text-gray-600"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isCreating}
                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-7 h-12 font-black shadow-md shadow-blue-200 cursor-pointer disabled:opacity-50"
                  >
                    {isCreating ? "Publishing..." : "Post Announcement Story"}
                  </Button>
                </div>
              </div>

              {/* Right Pane - Realtime Live Story Mockup */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center bg-[#F8FAFF] p-6 rounded-2xl border border-gray-100">
                <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-4">
                  Live Mobile Story Preview
                </p>

                <div className="w-[240px] aspect-[9/16] bg-gray-900 rounded-[32px] overflow-hidden shadow-2xl relative border-4 border-gray-800 flex flex-col justify-between">
                  {/* Media Preview inside Mockup */}
                  {mediaPreview ? (
                    contentType === "video" ? (
                      <video src={mediaPreview} className="absolute inset-0 w-full h-full object-cover" autoPlay muted loop />
                    ) : (
                      <img src={mediaPreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                    )
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-b from-blue-900 to-indigo-950 flex flex-col items-center justify-center text-blue-200/50 p-4 text-center">
                      <Megaphone size={48} className="mb-2" />
                      <span className="text-xs font-bold">Media Preview Area</span>
                    </div>
                  )}

                  {/* Top Bar Progress & Admin Info */}
                  <div className="relative p-3 z-10 space-y-2 bg-gradient-to-b from-black/80 to-transparent">
                    <div className="w-full h-1 bg-white/30 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-white rounded-full"
                        style={{ animation: mediaPreview ? "storyProgress 15s linear forwards" : "none", width: mediaPreview ? undefined : "30%" }}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-blue-500 border border-white text-[10px] font-bold text-white flex items-center justify-center">
                          A
                        </div>
                        <span className="text-[11px] font-bold text-white">Super Admin</span>
                      </div>
                      {isPremium && (
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 font-black uppercase flex items-center gap-1">
                          <Crown size={10} /> Premium
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Bottom Text Details */}
                  <div className="relative p-4 z-10 space-y-1 bg-gradient-to-t from-black/90 via-black/40 to-transparent text-white">
                    {selectedMusic && (
                      <div className="inline-flex items-center gap-1 text-[9px] font-bold text-sky-300 bg-black/40 px-2 py-0.5 rounded-full">
                        <Music size={10} className="animate-spin" />
                        <span className="truncate max-w-[140px]">{selectedMusic.title}</span>
                      </div>
                    )}
                    <h4 className="text-xs font-bold text-white truncate">{title || "Announcement Title"}</h4>
                    <p className="text-[10px] text-gray-300 line-clamp-2">{caption || "Caption text preview will appear here..."}</p>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- INTERACTIVE STORY VIEWER MODAL --- */}
      {previewStory && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-lg flex items-center justify-center p-4">
          <button
            onClick={() => setPreviewStory(null)}
            className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all cursor-pointer z-50"
          >
            <X size={24} />
          </button>

          <div className="w-full max-w-sm aspect-[9/16] bg-gray-900 rounded-[36px] overflow-hidden shadow-2xl relative border-2 border-white/20 flex flex-col justify-between">
            {/* Background Story Content */}
            {previewStory.contentType === "video" ? (
              <video
                src={previewStory.content}
                className="absolute inset-0 w-full h-full object-cover"
                autoPlay
                loop
                playsInline
              />
            ) : (
              <img
                src={previewStory.content}
                alt={previewStory.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}

            {/* Audio Audio Element for Background Music */}
            {previewStory.music?.audioUrl && (
              <audio
                ref={audioRef}
                src={previewStory.music.audioUrl}
                autoPlay
                loop
              />
            )}

            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/90 pointer-events-none" />

            {/* Top Bar Progress & Header */}
            <div className="relative p-4 z-20 space-y-3">
              <div className="w-full h-1 bg-white/30 rounded-full overflow-hidden">
                <div
                  key={previewStory._id}
                  className="h-full bg-white rounded-full"
                  style={{ animation: "storyProgress 15s linear forwards" }}
                  onAnimationEnd={() => {
                    // Stop audio when progress bar finishes
                    if (audioRef.current) {
                      audioRef.current.pause();
                      audioRef.current.currentTime = 0;
                    }
                    setIsPlayingAudio(false);
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-white">
                <div className="flex items-center gap-2.5">
                  {previewStory.user?.image ? (
                    <img
                      src={previewStory.user.image}
                      alt="User"
                      className="w-9 h-9 rounded-full border-2 border-blue-400 object-cover"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-bold text-sm">
                      A
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-bold leading-tight">
                      {previewStory.user?.firstName || "Super"} {previewStory.user?.lastName || "Admin"}
                    </p>
                    <p className="text-[10px] text-gray-300">{previewStory.timeAgo || "just now"}</p>
                  </div>
                </div>

                {previewStory.music && (
                  <button
                    onClick={() => {
                      if (audioRef.current) {
                        if (isPlayingAudio) audioRef.current.pause();
                        else audioRef.current.play();
                        setIsPlayingAudio(!isPlayingAudio);
                      }
                    }}
                    className="p-2 bg-white/20 rounded-full text-white backdrop-blur-md cursor-pointer"
                  >
                    {isPlayingAudio ? <Volume2 size={16} /> : <VolumeX size={16} />}
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Details Overlay */}
            <div className="relative p-6 z-20 space-y-3 text-white">
              {previewStory.music && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-sky-300">
                  <Music size={14} className="animate-spin" />
                  <span>{previewStory.music.title}</span>
                </div>
              )}

              <div>
                <h2 className="text-lg font-black mt-2 text-white">{previewStory.title}</h2>
                <p className="text-xs text-gray-200 mt-1 leading-relaxed">{previewStory.caption}</p>
              </div>

              <div className="pt-3 border-t border-white/20 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-pink-400 font-bold">
                  <Heart size={18} className="fill-pink-500" />
                  <span>{previewStory.heartCount || 0} Hearts</span>
                </div>
                <div className="flex items-center gap-1 text-gray-300 text-[11px]">
                  <Clock size={14} />
                  <span>Announcement Story</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- CUSTOM IMAGE FILTER EDITOR MODAL --- */}
      {isImageEditorOpen && rawImageUrl && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex flex-col animate-in fade-in duration-200">
          {/* Editor Header */}
          <div className="flex items-center justify-between px-6 py-4 bg-[#0f1117] border-b border-white/10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-600 rounded-xl">
                <Sparkles size={18} className="text-white" />
              </div>
              <div>
                <h2 className="text-white font-black text-base">Image Filter Studio</h2>
                <p className="text-gray-400 text-xs font-medium">Choose a filter to enhance your story image</p>
              </div>
            </div>
            <button
              onClick={() => setIsImageEditorOpen(false)}
              className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all"
            >
              <X size={18} />
            </button>
          </div>

          {/* Editor Body */}
          <div className="flex flex-1 overflow-hidden">
            {/* Left: Image Preview */}
            <div className="flex-1 flex items-center justify-center p-8 bg-[#0a0c12]">
              <div className="relative max-w-lg w-full">
                <img
                  ref={filterCanvasRef as any}
                  src={rawImageUrl}
                  alt="Preview"
                  className="w-full max-h-[65vh] object-contain rounded-2xl shadow-2xl transition-all duration-300"
                  style={{ filter: IMAGE_FILTERS.find(f => f.id === selectedFilter)?.css || "none" }}
                />
                {/* Current Filter Badge */}
                <div className="absolute bottom-3 left-3 px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-full text-xs font-bold text-white border border-white/10">
                  ✨ {IMAGE_FILTERS.find(f => f.id === selectedFilter)?.label || "Original"}
                </div>
              </div>
            </div>

            {/* Right: Filter Panel */}
            <div className="w-72 bg-[#0f1117] border-l border-white/10 flex flex-col">
              <div className="p-4 border-b border-white/10">
                <p className="text-white font-bold text-sm">Choose Filter</p>
                <p className="text-gray-500 text-xs mt-0.5">Tap a style to preview</p>
              </div>

              <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-3 content-start">
                {IMAGE_FILTERS.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setSelectedFilter(filter.id)}
                    className={cn(
                      "group relative flex flex-col items-center gap-2 p-2 rounded-2xl border-2 transition-all duration-200 cursor-pointer",
                      selectedFilter === filter.id
                        ? "border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/20"
                        : "border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10"
                    )}
                  >
                    {/* Filter Thumbnail */}
                    <div className="w-full aspect-square rounded-xl overflow-hidden relative">
                      <img
                        src={rawImageUrl}
                        alt={filter.label}
                        className="w-full h-full object-cover"
                        style={{ filter: filter.css }}
                      />
                      {selectedFilter === filter.id && (
                        <div className="absolute inset-0 flex items-center justify-center bg-blue-500/20">
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                            <Check size={14} className="text-white" />
                          </div>
                        </div>
                      )}
                    </div>
                    <span className={cn(
                      "text-[11px] font-bold",
                      selectedFilter === filter.id ? "text-blue-400" : "text-gray-400"
                    )}>{filter.label}</span>
                  </button>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="p-4 border-t border-white/10 space-y-3">
                <Button
                  type="button"
                  onClick={handleApplyFilter}
                  disabled={isSavingFilter}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-12 font-black shadow-md shadow-blue-500/20 cursor-pointer"
                >
                  {isSavingFilter ? (
                    <><Loader2 size={16} className="animate-spin" /> Applying...</>
                  ) : (
                    <><Check size={16} /> Apply & Continue</>
                  )}
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setMediaFile(rawImageFile);
                    setMediaPreview(rawImageUrl);
                    setIsImageEditorOpen(false);
                    toast.success("Image added without filter");
                  }}
                  className="w-full py-3 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
                >
                  Skip — Use without filter
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- CONFIRM DELETE MODAL --- */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 text-center shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Delete Announcement?</h3>
            <p className="text-xs text-gray-500 font-medium">
              This action cannot be undone. The story will be removed from all users' feeds immediately.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setDeleteId(null)}
                className="w-1/2 rounded-xl h-11 font-bold"
              >
                Cancel
              </Button>
              <Button
                disabled={isDeleting}
                onClick={() => handleDeleteStory(deleteId)}
                className="w-1/2 bg-red-600 hover:bg-red-700 text-white rounded-xl h-11 font-bold cursor-pointer"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
