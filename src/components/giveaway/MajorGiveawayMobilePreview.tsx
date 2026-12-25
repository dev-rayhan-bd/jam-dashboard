import React from "react";
import { 
  CloudUpload, 
  Trash2, 
  Wifi, 
  Battery, 
  Signal, 
  Clock, 
  Crown,
  Image as ImageIcon,
  Info,
  Crop
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface MajorGiveawayMobilePreviewProps {
  title: string;
  description: string;
  price: string;
  endDate: string;
  imagePreview: string | null;
  onFileSelectClick: () => void;
  onRemoveImage: () => void;
}

// Helper to calculate countdown numbers
const getCountdownValues = (targetDateStr: string) => {
  if (!targetDateStr) {
    return { months: "03", days: "24", hours: "15", mins: "48", label: "Only 3 Months Away" };
  }
  try {
    const target = new Date(targetDateStr).getTime();
    const now = new Date().getTime();
    const diff = target - now;

    if (diff <= 0) {
      return { months: "00", days: "00", hours: "00", mins: "00", label: "Draw Ended" };
    }

    const totalDays = Math.floor(diff / (1000 * 60 * 60 * 24));
    const months = Math.floor(totalDays / 30);
    const days = totalDays % 30;
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    const pad = (n: number) => n.toString().padStart(2, "0");
    const label = months > 0 ? `Only ${months} Month${months > 1 ? 's' : ''} Away` : `${totalDays} Days Away`;

    return {
      months: pad(months),
      days: pad(days),
      hours: pad(hours),
      mins: pad(mins),
      label,
    };
  } catch {
    return { months: "03", days: "24", hours: "15", mins: "48", label: "Only 3 Months Away" };
  }
};

export const MajorGiveawayMobilePreview: React.FC<MajorGiveawayMobilePreviewProps> = ({
  title,
  description,
  price,
  endDate,
  imagePreview,
  onFileSelectClick,
  onRemoveImage,
}) => {
  const countdown = getCountdownValues(endDate);

  const formattedPrice = price 
    ? (price.startsWith("$") ? price : `$${Number(price).toLocaleString()}`) 
    : "$16,999";

  return (
    <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm sticky top-8 space-y-5">
      {/* Panel Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">
            Mobile App Live Preview
          </h3>
          <p className="text-xs text-gray-500 font-medium">
            Major Giveaway app screen design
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

      {/* Smartphone Mockup Container */}
      <div className="relative mx-auto w-full max-w-[340px] bg-slate-950 p-3 rounded-[44px] shadow-2xl ring-1 ring-slate-800/60 transition-all hover:shadow-blue-500/10">
        {/* Phone Hardware Side Buttons */}
        <div className="absolute -left-2 top-24 w-1 h-8 bg-slate-700 rounded-l-sm" />
        <div className="absolute -left-2 top-36 w-1 h-12 bg-slate-700 rounded-l-sm" />
        <div className="absolute -left-2 top-50 w-1 h-12 bg-slate-700 rounded-l-sm" />
        <div className="absolute -right-2 top-32 w-1 h-16 bg-slate-700 rounded-r-sm" />

        {/* Screen Container with Electric Blue Theme */}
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
              className="group relative w-full aspect-[16/9] bg-white rounded-2xl overflow-hidden border border-white/30 cursor-pointer shadow-lg transition-all hover:border-white"
            >
              {imagePreview ? (
                <img 
                  src={imagePreview} 
                  alt="Major Giveaway Banner Preview" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-slate-100 text-slate-700">
                  <div className="p-2 rounded-full bg-[#00AAFF]/10 text-[#00AAFF] mb-1.5 group-hover:scale-110 transition-transform">
                    <CloudUpload size={24} />
                  </div>
                  <p className="text-xs font-black text-slate-800">Tap to Upload Giveaway Photo</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">High-res prize photo (16:9 ratio)</p>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-[9px] font-bold text-[#00AAFF] bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                    <Crop size={9} /> Crop in 16:9
                  </span>
                </div>
              )}

              {/* Top-Left Major Giveaway Badge */}
              <div className="absolute top-2.5 left-2.5 pointer-events-none z-10">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#00A3FF] text-white border border-white/40 flex items-center gap-1 shadow-md">
                  MAJOR GIVEAWAY 🔥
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
                  <ImageIcon size={14} /> {imagePreview ? "Change Photo" : "Upload Photo"}
                </span>
              </div>
            </div>

            {/* 2. COUNTDOWN TIMER BOX */}
            <div className="bg-white/15 border border-white/25 rounded-2xl p-3 backdrop-blur-sm space-y-2 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Clock size={13} />
                <span>DRAW IN: {countdown.label}</span>
              </div>

              {/* 4 Countdown Boxes */}
              <div className="grid grid-cols-4 gap-2 pt-0.5">
                <div className="bg-[#0070C0]/90 border border-white/20 p-2 rounded-xl text-center shadow-inner">
                  <span className="block text-sm font-black text-white leading-none">{countdown.months}</span>
                  <span className="text-[9px] font-bold text-blue-100 uppercase tracking-widest mt-1 block">MO</span>
                </div>
                <div className="bg-[#0070C0]/90 border border-white/20 p-2 rounded-xl text-center shadow-inner">
                  <span className="block text-sm font-black text-white leading-none">{countdown.days}</span>
                  <span className="text-[9px] font-bold text-blue-100 uppercase tracking-widest mt-1 block">D</span>
                </div>
                <div className="bg-[#0070C0]/90 border border-white/20 p-2 rounded-xl text-center shadow-inner">
                  <span className="block text-sm font-black text-white leading-none">{countdown.hours}</span>
                  <span className="text-[9px] font-bold text-blue-100 uppercase tracking-widest mt-1 block">H</span>
                </div>
                <div className="bg-[#0070C0]/90 border border-white/20 p-2 rounded-xl text-center shadow-inner">
                  <span className="block text-sm font-black text-white leading-none">{countdown.mins}</span>
                  <span className="text-[9px] font-bold text-blue-100 uppercase tracking-widest mt-1 block">M</span>
                </div>
              </div>
            </div>

            {/* 3. TITLE & DESCRIPTION */}
            <div className="space-y-1.5 px-0.5">
              <h4 className="text-lg font-black text-white leading-tight tracking-tight">
                {title ? `${title} 🔥` : "CHRISTMAS MAJOR BIKE GIVEAWAY 🔥"}
              </h4>
              <p className="text-xs font-medium text-white/90 leading-relaxed">
                {description || "The biggest prize of the year is coming and every paid Syndicate member is automatically entered!"}
              </p>
            </div>

            {/* 4. GRAND PRIZE SECTION & RRP BADGE */}
            <div className="space-y-2 pt-1">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-200 block">
                  GRAND PRIZE
                </span>
                <h5 className="text-xl font-black text-white leading-tight">
                  {title || "2026 Honda CRF250R"}
                </h5>
              </div>

              {/* RRP Price Badge Pill */}
              <div className="inline-flex items-baseline gap-1.5 px-4 py-2 rounded-2xl bg-white/10 border border-white/30 backdrop-blur-md">
                <span className="text-xs font-bold text-blue-100 uppercase">RRP</span>
                <span className="text-xl font-black text-white tracking-tight">
                  {formattedPrice}
                </span>
                <span className="text-xs font-bold text-blue-100 lowercase">nzd</span>
              </div>
            </div>

            {/* 5. SYNDICATE AUTOMATIC ENTRY CARD */}
            <div className="bg-white/15 border border-white/25 rounded-2xl p-4 space-y-2 backdrop-blur-sm shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-white/20 rounded-xl text-white">
                  <Crown size={20} />
                </div>
                <h5 className="text-sm font-black text-white leading-snug">
                  Automatic Entry for<br />Syndicate Members
                </h5>
              </div>
              <p className="text-xs text-white/95 leading-relaxed font-medium">
                Every active paid Syndicate member is automatically in the draw. No extra steps needed just stay subscribed and you're in! 👊
              </p>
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
          {imagePreview ? "Change Photo" : "Upload Photo"}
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
