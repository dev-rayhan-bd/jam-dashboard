import React, { useState, useEffect } from "react";
import { 
  CloudUpload, 
  Trash2, 
  Wifi, 
  Battery, 
  Signal, 
  Gift,
  Image as ImageIcon,
  Info,
  Crop
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface WeeklyPrizeMobilePreviewProps {
  selectedWeek: string;
  title: string;
  description: string;
  endDate: string;
  endTime: string;
  imagePreview: string | null;
  onFileSelectClick: () => void;
  onRemoveImage: () => void;
}

export const WeeklyPrizeMobilePreview: React.FC<WeeklyPrizeMobilePreviewProps> = ({
  selectedWeek,
  title,
  description,
  endDate,
  endTime,
  imagePreview,
  onFileSelectClick,
  onRemoveImage,
}) => {
  const [countdown, setCountdown] = useState({
    days: "03",
    hours: "14",
    mins: "32",
    secs: "42",
  });

  useEffect(() => {
    const updateCountdown = () => {
      if (!endDate) {
        setCountdown({ days: "03", hours: "14", mins: "32", secs: "42" });
        return;
      }
      try {
        const timeStr = endTime ? endTime : "23:59";
        const target = new Date(`${endDate}T${timeStr}:00`).getTime();
        const now = new Date().getTime();
        const diff = target - now;

        if (diff <= 0) {
          setCountdown({ days: "00", hours: "00", mins: "00", secs: "00" });
          return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);

        const pad = (n: number) => n.toString().padStart(2, "0");

        setCountdown({
          days: pad(days),
          hours: pad(hours),
          mins: pad(mins),
          secs: pad(secs),
        });
      } catch {
        setCountdown({ days: "03", hours: "14", mins: "32", secs: "42" });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [endDate, endTime]);

  return (
    <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm sticky top-8 space-y-5">
      {/* Panel Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">
            Mobile App Live Preview
          </h3>
          <p className="text-xs text-gray-500 font-medium">
            Weekly Prize app screen representation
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
              Please crop and upload your image in <strong>16:9 aspect ratio</strong> (e.g. 1920×1080) for the best fit on mobile screens.
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-[#00AAFF]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00AAFF] animate-ping" />
            Live Sync
          </span>
        </div>
      </div>

      {/* Smartphone Hardware Mockup Container */}
      <div className="relative mx-auto w-full max-w-[340px] bg-slate-950 p-3 rounded-[44px] shadow-2xl ring-1 ring-slate-800/60 transition-all hover:shadow-blue-500/10">
        {/* Hardware Side Buttons */}
        <div className="absolute -left-2 top-24 w-1 h-8 bg-slate-700 rounded-l-sm" />
        <div className="absolute -left-2 top-36 w-1 h-12 bg-slate-700 rounded-l-sm" />
        <div className="absolute -left-2 top-50 w-1 h-12 bg-slate-700 rounded-l-sm" />
        <div className="absolute -right-2 top-32 w-1 h-16 bg-slate-700 rounded-r-sm" />

        {/* Screen Container with Electric Blue Theme */}
        <div className="relative bg-[#009DFF] text-white rounded-[34px] overflow-hidden border border-slate-800 shadow-inner h-[580px] flex flex-col justify-between select-none">
          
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
              className="group relative w-full aspect-[16/9] bg-white rounded-2xl overflow-hidden border border-white/30 cursor-pointer shadow-lg transition-all hover:border-white"
            >
              {imagePreview ? (
                <img 
                  src={imagePreview} 
                  alt="Weekly Prize Banner Preview" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-slate-100 text-slate-700">
                  <div className="p-2 rounded-full bg-[#00AAFF]/10 text-[#00AAFF] mb-1.5 group-hover:scale-110 transition-transform">
                    <CloudUpload size={24} />
                  </div>
                  <p className="text-xs font-black text-slate-800">Tap to Upload Prize Image</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">High-res prize photo (16:9 ratio)</p>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-[9px] font-bold text-[#00AAFF] bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                    <Crop size={9} /> Crop in 16:9
                  </span>
                </div>
              )}

              {/* Top-Left Week Prize Badge */}
              <div className="absolute top-2.5 left-2.5 pointer-events-none z-10">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#00A3FF] text-white border border-white/40 shadow-md">
                  WEEK {selectedWeek || "18"} PRIZE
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

              {/* Hover Change Image Button */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                <span className="px-3 py-1.5 bg-white text-[#009DFF] text-xs font-black rounded-xl shadow-lg flex items-center gap-1.5">
                  <ImageIcon size={14} /> {imagePreview ? "Change Image" : "Upload Image"}
                </span>
              </div>
            </div>

            {/* 2. TITLE & DESCRIPTION */}
            <div className="space-y-1.5 px-0.5">
              <h4 className="text-lg font-black text-white leading-tight tracking-tight">
                {title || "Premium Decal Kit + T-Shirt"}
              </h4>
              <p className="text-xs font-medium text-white/90 leading-relaxed">
                {description || "Custom Un4seen graphics kit with exclusive Syndicate tee"}
              </p>
            </div>

            {/* 3. DRAWING IN COUNTDOWN TIMER SECTION */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center gap-2 text-sm font-black text-white">
                <Gift size={18} className="text-white" />
                <span>Drawing In:</span>
              </div>

              {/* 4 Cyan-Blue Countdown Cards */}
              <div className="grid grid-cols-4 gap-2">
                <div className="bg-[#00AAFF] border border-white/30 p-2.5 rounded-2xl text-center shadow-md flex flex-col items-center justify-center">
                  <span className="text-xl font-black text-white leading-none">{countdown.days}</span>
                  <span className="text-[10px] font-bold text-white mt-1.5 block">Days</span>
                </div>
                <div className="bg-[#00AAFF] border border-white/30 p-2.5 rounded-2xl text-center shadow-md flex flex-col items-center justify-center">
                  <span className="text-xl font-black text-white leading-none">{countdown.hours}</span>
                  <span className="text-[10px] font-bold text-white mt-1.5 block">Hours</span>
                </div>
                <div className="bg-[#00AAFF] border border-white/30 p-2.5 rounded-2xl text-center shadow-md flex flex-col items-center justify-center">
                  <span className="text-xl font-black text-white leading-none">{countdown.mins}</span>
                  <span className="text-[10px] font-bold text-white mt-1.5 block">Mins</span>
                </div>
                <div className="bg-[#00AAFF] border border-white/30 p-2.5 rounded-2xl text-center shadow-md flex flex-col items-center justify-center">
                  <span className="text-xl font-black text-white leading-none">{countdown.secs}</span>
                  <span className="text-[10px] font-bold text-white mt-1.5 block">Secs</span>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Home Indicator Line */}
          <div className="pb-2 pt-1 bg-[#009DFF] flex justify-center">
            <div className="w-24 h-1 bg-white/60 rounded-full" />
          </div>

        </div>
      </div>

      {/* External Upload & Action Buttons */}
      <div className="flex items-center gap-2 pt-1">
        <Button
          type="button"
          onClick={onFileSelectClick}
          className="flex-1 bg-[#00AAFF] hover:bg-[#0099EE] text-white font-bold text-xs h-10 rounded-xl shadow-sm"
        >
          <CloudUpload size={14} />
          {imagePreview ? "Change Prize Image" : "Upload Prize Image"}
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
        ⚡ Form inputs instantly sync live into the mobile app preview.
      </p>
    </div>
  );
};
