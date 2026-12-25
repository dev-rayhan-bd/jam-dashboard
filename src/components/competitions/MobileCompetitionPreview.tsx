import React from "react";
import { 
  CloudUpload, 
  Trash2, 
  Wifi, 
  Battery, 
  Signal, 
  Trophy, 
  Clock, 
  Calendar,
  ChevronRight,
  Heart,
  Image as ImageIcon,
  Info,
  Crop
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface MobileCompetitionPreviewProps {
  title: string;
  description: string;
  grandPrize: string;
  rules: string[];
  startDate: string;
  endDate: string;
  entryEndDate: string;
  imagePreview: string | null;
  onFileSelectClick: () => void;
  onRemoveImage: () => void;
}

const formatDateStr = (dateStr: string, fallback: string) => {
  if (!dateStr) return fallback;
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return fallback;
    return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  } catch {
    return fallback;
  }
};

export const MobileCompetitionPreview: React.FC<MobileCompetitionPreviewProps> = ({
  title,
  description,
  grandPrize,
  startDate,
  endDate,
  imagePreview,
  onFileSelectClick,
  onRemoveImage,
}) => {
  const formattedStart = formatDateStr(startDate, "September 20, 2026");
  const formattedEnd = formatDateStr(endDate, "September 27, 2026");

  return (
    <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm sticky top-8 space-y-5">
      {/* Panel Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">
            Mobile App Live Preview
          </h3>
          <p className="text-xs text-gray-500 font-medium">
            Matches exact mobile app design screen
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Tooltip for 16:9 ratio instruction */}
          <div className="relative group/tip">
            <button
              type="button"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200/80 cursor-help transition-all hover:bg-amber-100"
            >
              <Info size={11} />
              <span>16:9 Ratio</span>
            </button>
            <div className="absolute right-0 top-full mt-1.5 w-60 p-2.5 bg-gray-900 text-white text-[11px] leading-relaxed rounded-xl shadow-xl z-50 pointer-events-none opacity-0 group-hover/tip:opacity-100 transition-opacity duration-200">
              <p className="font-bold text-amber-400 mb-0.5 flex items-center gap-1">
                <Crop size={11} /> 16:9 Crop Instruction
              </p>
              Please crop and upload your banner in <strong>16:9 aspect ratio</strong> (e.g. 1920×1080) for the best fit on mobile screens.
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-[#00AAFF]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00AAFF] animate-ping" />
            Live Sync
          </span>
        </div>
      </div>

      {/* Phone Frame Mockup */}
      <div className="relative mx-auto w-full max-w-[340px] bg-slate-950 p-3 rounded-[44px] shadow-2xl ring-1 ring-slate-800/60 transition-all hover:shadow-blue-500/10">
        {/* Phone Side Hardware Buttons */}
        <div className="absolute -left-2 top-24 w-1 h-8 bg-slate-700 rounded-l-sm" />
        <div className="absolute -left-2 top-36 w-1 h-12 bg-slate-700 rounded-l-sm" />
        <div className="absolute -left-2 top-50 w-1 h-12 bg-slate-700 rounded-l-sm" />
        <div className="absolute -right-2 top-32 w-1 h-16 bg-slate-700 rounded-r-sm" />

        {/* Screen Container with Electric Blue Mobile Background */}
        <div className="relative bg-[#009DFF] text-white rounded-[34px] overflow-hidden border border-slate-800 shadow-inner h-[620px] flex flex-col justify-between select-none">
          
          {/* Status Bar */}
          <div className="px-5 pt-3 pb-1 flex justify-between items-center text-[10px] font-semibold text-white/90 z-30 bg-[#009DFF]/90 backdrop-blur-md">
            <span>9:41</span>
            {/* Dynamic Island / Notch */}
            <div className="w-20 h-4 bg-black rounded-full flex items-center justify-center gap-1.5 px-2">
              <div className="w-2 h-2 rounded-full bg-slate-800" />
              <div className="w-1.5 h-1.5 rounded-full bg-blue-900/60" />
            </div>
            <div className="flex items-center gap-1.5">
              <Signal size={10} />
              <Wifi size={10} />
              <Battery size={12} className="rotate-90" />
            </div>
          </div>

          {/* Mobile Screen Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-4">
            
            {/* 1. TOP BANNER IMAGE CONTAINER (16:9 Ratio) */}
            <div 
              onClick={onFileSelectClick}
              className="group relative w-full aspect-[16/9] bg-blue-900/30 rounded-2xl overflow-hidden border border-white/20 cursor-pointer shadow-lg transition-all hover:border-white"
            >
              {imagePreview ? (
                <img 
                  src={imagePreview} 
                  alt="Competition Banner Preview" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-gradient-to-b from-[#0099FF] to-[#0080FF]">
                  <div className="p-2.5 rounded-full bg-white/20 text-white mb-1.5 group-hover:scale-110 transition-transform shadow-inner">
                    <CloudUpload size={24} />
                  </div>
                  <p className="text-xs font-black text-white">Tap to Upload Banner Image</p>
                  <p className="text-[10px] text-white/80 mt-0.5">Recommended ratio: 16:9</p>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-[9px] font-bold text-white bg-white/20 px-2 py-0.5 rounded-full border border-white/30 backdrop-blur-sm">
                    <Crop size={9} /> Crop in 16:9
                  </span>
                </div>
              )}

              {/* Top-Left Voting Now Pill Badge */}
              <div className="absolute top-2.5 left-2.5 pointer-events-none z-10">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/25 backdrop-blur-md text-white border border-white/30 flex items-center gap-1 shadow-md">
                  🩵 VOTING NOW
                </span>
              </div>

              {/* Top-Right 16:9 Ratio Badge with hover tooltip */}
              <div className="absolute top-2.5 right-2.5 z-10">
                <div className="relative group/ratiobadge">
                  <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-black/60 text-white backdrop-blur-md border border-white/20 flex items-center gap-1">
                    <Crop size={9} /> 16:9
                  </span>
                  <div className="absolute right-0 top-full mt-1 w-48 p-2 bg-gray-950/95 text-white text-[10px] leading-snug rounded-lg shadow-xl z-50 pointer-events-none opacity-0 group-hover/ratiobadge:opacity-100 transition-opacity border border-gray-700">
                    Crop and add image in <strong>16:9 aspect ratio</strong> for best display.
                  </div>
                </div>
              </div>

              {/* Hover Change Banner Button */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                <span className="px-3 py-1.5 bg-white text-[#009DFF] text-xs font-black rounded-xl shadow-lg flex items-center gap-1.5">
                  <ImageIcon size={14} /> {imagePreview ? "Change Image" : "Upload Image"}
                </span>
              </div>
            </div>

            {/* 2. TITLE & DESCRIPTION */}
            <div className="space-y-1.5 px-0.5">
              <h4 className="text-lg font-black text-white leading-tight tracking-tight">
                {title || "Design the Sickest Graphics Kit"}
              </h4>
              <p className="text-xs font-medium text-white/90 leading-relaxed">
                {description || "Create the ultimate graphics kit design. Most creative and sickest design that gets the most votes wins"}
              </p>
            </div>

            {/* 3. GRAND PRIZE CARD */}
            <div className="bg-white/15 border border-white/20 rounded-2xl p-4 backdrop-blur-sm space-y-1.5 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-white/20 rounded-lg text-white">
                  <Trophy size={18} />
                </div>
                <h5 className="text-sm font-black uppercase tracking-wider text-white">
                  GRAND PRIZE
                </h5>
              </div>
              <p className="text-xs text-white/95 leading-snug font-medium pl-0.5">
                {grandPrize || "Win your design made for your bike - just pay freight! Design gets rendered and uploaded to our website."}
              </p>
            </div>

            {/* 4. DATES ROW */}
            <div className="flex items-center gap-2 text-[11px] font-bold text-white/90 px-0.5">
              <div className="flex items-center gap-1">
                <Calendar size={12} className="text-white" />
                <span>{formattedStart}</span>
              </div>
              <span>➔</span>
              <div className="flex items-center gap-1">
                <Clock size={12} className="text-white" />
                <span>{formattedEnd}</span>
              </div>
            </div>

            {/* 5. VOTE FOR YOUR FAVORITE SECTION */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <h5 className="text-base font-black text-white">
                  Vote for Your Favorite
                </h5>
                <button className="bg-white text-[#009DFF] px-3 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1 hover:bg-blue-50 transition-colors">
                  View Entries <ChevronRight size={12} />
                </button>
              </div>

              {/* Sample Entry Cards */}
              <div className="space-y-2">
                {/* Entry 1 */}
                <div className="bg-white/15 border border-white/20 rounded-2xl p-2.5 flex items-center justify-between text-white backdrop-blur-sm">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-bold text-xs overflow-hidden">
                      🏍️
                    </div>
                    <div>
                      <p className="text-xs font-black">Flame Thunder</p>
                      <p className="text-[10px] text-white/80 font-medium">by Jake Thompson • #SYN-1892</p>
                    </div>
                  </div>
                  <span className="bg-white text-[#009DFF] text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <Heart size={10} className="fill-[#009DFF]" /> 88
                  </span>
                </div>

                {/* Entry 2 */}
                <div className="bg-white/15 border border-white/20 rounded-2xl p-2.5 flex items-center justify-between text-white backdrop-blur-sm">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-bold text-xs overflow-hidden">
                      🏍️
                    </div>
                    <div>
                      <p className="text-xs font-black">Neon Storm</p>
                      <p className="text-[10px] text-white/80 font-medium">by Sarah Martinez • #SYN-4521</p>
                    </div>
                  </div>
                  <span className="bg-white text-[#009DFF] text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <Heart size={10} className="fill-[#009DFF]" /> 80
                  </span>
                </div>

                {/* Entry 3 */}
                <div className="bg-white/15 border border-white/20 rounded-2xl p-2.5 flex items-center justify-between text-white backdrop-blur-sm">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-bold text-xs overflow-hidden">
                      🏍️
                    </div>
                    <div>
                      <p className="text-xs font-black">Shadow Strike</p>
                      <p className="text-[10px] text-white/80 font-medium">by Alex Rivera • #SYN-1892</p>
                    </div>
                  </div>
                  <span className="bg-white text-[#009DFF] text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <Heart size={10} className="fill-[#009DFF]" /> 77
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Home Indicator */}
          <div className="pb-2 pt-1 bg-[#009DFF] flex justify-center">
            <div className="w-24 h-1 bg-white/60 rounded-full" />
          </div>

        </div>
      </div>

      {/* External Upload & Action Controls */}
      <div className="flex items-center gap-2 pt-1">
        <Button
          type="button"
          onClick={onFileSelectClick}
          className="flex-1 bg-[#00AAFF] hover:bg-[#0099EE] text-white font-bold text-xs h-10 rounded-xl shadow-sm"
        >
          <CloudUpload size={14} />
          {imagePreview ? "Change Mobile Banner" : "Upload Banner Image"}
        </Button>
        {imagePreview && (
          <Button
            type="button"
            variant="outline"
            onClick={onRemoveImage}
            className="text-red-500 border-red-200 hover:bg-red-50 text-xs h-10 px-3 rounded-xl"
            title="Remove Image"
          >
            <Trash2 size={14} />
          </Button>
        )}
      </div>

      <p className="text-[10px] text-gray-400 text-center italic">
        ⚡ Live sync: Typing in the form instantly updates this mobile screen preview.
      </p>
    </div>
  );
};
