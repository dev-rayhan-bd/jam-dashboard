import { useState, useRef } from "react";
import { 
  Camera, 
  ChevronDown, 
  Search, 
  Send, 
  Music,
  Check,

} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// --- Configuration Data ---
const CATEGORIES = ["#MyStory", "#MyRide", "#Action", "#Setup", "#Event"];
const MUSIC_OPTIONS = ["No Music", "Hyper Beat 1", "Energy Track", "Chill Vibes", "Rock Anthem"];
const FILTERS = ["None", "Vintage", "B&W", "Cool", "Warm", "Vivid", "Fade"];

// CSS Filter Styles Mapping
const FILTER_STYLES: Record<string, string> = {
  None: "none",
  Vintage: "sepia(0.5) contrast(1.1) brightness(0.9)",
  "B&W": "grayscale(1)",
  Cool: "hue-rotate(30deg) saturate(1.2)",
  Warm: "sepia(0.3) saturate(1.4)",
  Vivid: "saturate(2) contrast(1.1)",
  Fade: "opacity(0.8) brightness(1.1)",
};

const UploadStoryPage = () => {
  // States
  const [image, setImage] = useState<{ file: File; preview: string } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [caption, setCaption] = useState("");
  const [selectedMusic, setSelectedMusic] = useState("No Music");
  const [selectedFilter, setSelectedFilter] = useState("None");
  const [autoZoom, setAutoZoom] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handlers
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) return toast.error("File too large (Max 10MB)");
      setImage({ file, preview: URL.createObjectURL(file) });
      toast.success("Image added to story!");
    }
  };

  const handlePostStory = () => {
    if (!image) return toast.warning("Please upload an image!");
    if (!selectedCategory) return toast.warning("Please select a category!");

    setIsPosting(true);
    toast.promise(new Promise((resolve) => setTimeout(resolve, 2000)), {
      loading: 'Syncing settings and posting story...',
      success: () => {
        setIsPosting(false);
        setImage(null);
        setCaption("");
        return "Story successfully posted to Syndicate Feed!";
      },
      error: 'Upload failed',
    });
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col items-center pb-20">
      {/* Header */}
      <header className="w-full mb-8 text-left max-w-[500px]">
        <h1 className="text-[28px] font-black text-gray-900 tracking-tight">Add Story</h1>
        <p className="text-[14px] text-gray-500 font-medium italic">Set Category, Caption, Add Music & Filter</p>
      </header>

      {/* Main Container Card */}
      <div className="w-full max-w-[480px] bg-white rounded-[40px] border-[1.5px] border-blue-100 shadow-2xl shadow-blue-50/50 p-10 relative overflow-hidden">
        
        <h2 className="text-xl font-black text-gray-800 mb-8">Image Upload</h2>

        {/* --- Functional Image Preview Area --- */}
        <div className="flex justify-center mb-10">
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
          
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "w-28 h-28 rounded-full flex items-center justify-center cursor-pointer transition-all border-4 border-white shadow-xl overflow-hidden relative group",
              !image && "bg-[#00AAFF] hover:bg-[#0099EE]"
            )}
          >
            {image ? (
              <div className="w-full h-full relative">
                <img 
                  src={image.preview} 
                  alt="Preview" 
                  style={{ 
                    filter: FILTER_STYLES[selectedFilter], // Functional Filter
                    objectFit: autoZoom ? "cover" : "contain", // Functional Crop
                    transform: autoZoom ? "scale(1.1)" : "scale(1)" // Functional Zoom
                  }}
                  className="w-full h-full transition-all duration-500"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="text-white" size={24} />
                </div>
              </div>
            ) : (
              <Camera className="text-white" size={36} strokeWidth={2.5} />
            )}
          </div>
        </div>

        {/* --- Form Section --- */}
        <div className="space-y-6 text-left">
          
          {/* Category Select */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[2px] ml-1">Category</label>
            <div className="relative group">
              <select 
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full h-11 px-4 bg-[#F8FAFF] border border-gray-200 rounded-xl appearance-none outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-bold text-gray-600 cursor-pointer"
              >
                <option value="" disabled>Select an Category</option>
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            </div>
          </div>

          {/* Caption */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[2px] ml-1">Caption</label>
            <textarea 
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Add a caption..."
              className="w-full h-24 p-4 bg-[#F8FAFF] border border-gray-100 rounded-xl outline-none focus:ring-4 focus:ring-blue-100 focus:border-[#00AAFF] font-medium text-gray-700 resize-none transition-all"
            />
          </div>

          {/* Music Select */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[2px] ml-1">Add Music</label>
            <div className="relative group">
              <select 
                value={selectedMusic}
                onChange={(e) => setSelectedMusic(e.target.value)}
                className="w-full h-11 px-4 bg-[#F8FAFF] border border-gray-200 rounded-xl appearance-none outline-none focus:ring-4 focus:ring-blue-100 focus:border-[#00AAFF] font-bold text-gray-600 cursor-pointer"
              >
                {MUSIC_OPTIONS.map(track => <option key={track} value={track}>{track}</option>)}
              </select>
              <Music className="absolute right-12 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            </div>
          </div>

          {/* Functional Filters Pill Buttons */}
          <div className="space-y-3">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[2px] ml-1">Filter</label>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map(f => (
                <button
                  key={f}
                  onClick={() => setSelectedFilter(f)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-[11px] font-bold transition-all border",
                    selectedFilter === f 
                      ? "bg-[#00AAFF] border-[#00AAFF] text-white shadow-lg shadow-blue-100 scale-105" 
                      : "bg-white border-gray-100 text-gray-400 hover:border-blue-200"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Functional Auto Zoom/Crop Box */}
          <div 
            onClick={() => setAutoZoom(!autoZoom)}
            className={cn(
              "flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all border group mt-4",
              autoZoom ? "bg-[#F8FAFF] border-blue-200" : "bg-[#F8FAFF] border-gray-100"
            )}
          >
            <div className="flex items-center gap-3">
              <div className={cn(
                "p-2 rounded-lg shadow-sm transition-colors",
                autoZoom ? "bg-white text-[#00AAFF]" : "bg-white text-gray-400 group-hover:text-gray-600"
              )}>
                <Search size={18} />
              </div>
              <span className={cn("text-sm font-bold transition-colors", autoZoom ? "text-gray-800" : "text-gray-500")}>
                Auto Zoom/Crop
              </span>
            </div>
            <div className={cn(
              "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
              autoZoom ? "bg-[#00AAFF] border-[#00AAFF] scale-110 shadow-md shadow-blue-100" : "bg-white border-gray-200"
            )}>
              {autoZoom && <Check size={14} className="text-white" strokeWidth={4} />}
            </div>
          </div>

          {/* Post Action Button */}
          <div className="pt-6">
            <Button 
              disabled={isPosting}
              onClick={handlePostStory}
              className="w-full bg-[#00AAFF] hover:bg-[#0099EE] h-14 rounded-2xl text-white font-black text-sm gap-3 border-none shadow-xl shadow-blue-400/20 active:scale-95 transition-all disabled:opacity-70"
            >
              <Send size={20} className={cn(isPosting && "animate-bounce")} />
              Post Story
            </Button>
            <p className="mt-6 text-[10px] text-gray-400 text-center font-bold uppercase tracking-wider italic">
              Visible for 24 hours in Syndicate feed.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default UploadStoryPage;