import React from "react";
import { 
  CloudUpload, 
  Wifi, 
  Battery, 
  Signal, 
  Image as ImageIcon,
  Info,
  Crop,
  Copy,
  ExternalLink,
  ChevronLeft
} from "lucide-react";


interface Un4seenWorldMobilePreviewProps {
  title: string;
  subTitle: string;
  description: string;
  discountCode: string;
  imagePreview: string | null;
  onFileSelectClick: () => void;
  onRemoveImage: () => void;
}

export const Un4seenWorldMobilePreview: React.FC<Un4seenWorldMobilePreviewProps> = ({
  title,
  subTitle,
  description,
  discountCode,
  imagePreview,
  onFileSelectClick,
}) => {
  return (
    <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm sticky top-8 space-y-5 w-full">
      {/* Panel Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">
            Mobile App Live Preview
          </h3>
          <p className="text-xs text-gray-500 font-medium">
            Un4seen World app screen representation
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

        {/* Screen Container */}
        <div className="relative bg-white text-slate-900 rounded-[34px] overflow-hidden border border-slate-800 shadow-inner h-[580px] flex flex-col select-none">
          
          {/* Status Bar */}
          <div className="px-5 pt-3 pb-1 flex justify-between items-center text-[10px] font-semibold text-slate-900 z-30 bg-white backdrop-blur-md">
            <span>11:05</span>
            {/* Dynamic Island / Notch */}
            <div className="w-20 h-4 bg-black rounded-full flex items-center justify-center gap-1.5 px-2">
              <div className="w-2 h-2 rounded-full bg-slate-800" />
              <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />
            </div>
            <div className="flex items-center gap-1.5">
              <Signal size={10} />
              <Wifi size={10} />
              <Battery size={12} className="rotate-90" />
            </div>
          </div>

          {/* Header */}
          <div className="px-4 py-2 flex items-center bg-white border-b border-gray-100">
            <button className="text-slate-800">
              <ChevronLeft size={20} />
            </button>
            <div className="flex-1 text-center">
              <h2 className="text-[13px] font-bold">Un4seen World</h2>
              <p className="text-[10px] text-gray-500">Explore the brands behind the movement 👊</p>
            </div>
            <div className="w-5" /> {/* Placeholder for balance */}
          </div>

          {/* Mobile Screen Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-4 pb-10 bg-white">
            
            {/* The Full Ecosystem Card (Static preview) */}
            <div className="bg-[#008AE6] rounded-xl p-4 text-white shadow-sm">
              <h3 className="font-bold text-sm mb-1">The Full Ecosystem</h3>
              <p className="text-[11px] leading-snug text-white/90 mb-2">
                All companies connected to Un4seen — built to support riders, style, and the full setup. Use your Syndicate codes for exclusive discounts! 🔥
              </p>
              <div className="inline-flex items-center gap-1 text-[10px] font-bold">
                <span>⚡</span> 15% OFF with Syndicate Codes
              </div>
            </div>

            <h3 className="font-bold text-sm text-slate-800">Featured Brands</h3>

            {/* Featured Brand Preview Card */}
            <div className="bg-[#008AE6] rounded-xl overflow-hidden shadow-sm flex flex-col">
              {/* IMAGE CONTAINER (16:9 Ratio) */}
              <div 
                onClick={onFileSelectClick}
                className="group relative w-full aspect-[16/9] bg-white cursor-pointer transition-all border-b border-white/10"
              >
                {imagePreview ? (
                  <img 
                    src={imagePreview} 
                    alt="Brand Preview" 
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-slate-100 text-slate-700">
                    <div className="p-2 rounded-full bg-[#00AAFF]/10 text-[#00AAFF] mb-1.5 group-hover:scale-110 transition-transform">
                      <CloudUpload size={24} />
                    </div>
                    <p className="text-xs font-black text-slate-800">Tap to Upload Image</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Brand photo (16:9 ratio)</p>
                  </div>
                )}
                
                {/* Hover Change Image Button */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                  <span className="px-3 py-1.5 bg-white text-[#009DFF] text-xs font-black rounded-xl shadow-lg flex items-center gap-1.5">
                    <ImageIcon size={14} /> {imagePreview ? "Change Image" : "Upload Image"}
                  </span>
                </div>
              </div>

              <div className="p-4 flex flex-col flex-1 text-white">
                <h4 className="text-[15px] font-bold leading-tight mb-1">
                  {title || "Acen Seats"}
                </h4>
                {subTitle && (
                  <p className="text-[11px] font-medium text-white/90 mb-1.5">
                    {subTitle}
                  </p>
                )}
                <div className="text-[10px] text-white/80 leading-relaxed whitespace-pre-wrap flex-1 mb-4">
                  {description || "Ace'n Seats is your family owned Custom Seat Cover company.\n\nOur Custom Seat Covers are Designed & Made here in New Zealand From the highest quality products available."}
                </div>

                {/* Syndicate Code Block */}
                <div className="bg-[#5AC8FA] rounded-lg p-3 flex items-center justify-between mb-3 shadow-inner">
                  <div>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-white/90 mb-0.5">
                      SYNDICATE CODE
                    </div>
                    <div className="text-sm font-bold text-white tracking-widest">
                      {discountCode || "ACEIT15SYN"}
                    </div>
                    <div className="text-[9px] text-white/90">OFF your order</div>
                  </div>
                  <button className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-[#008AE6] shadow-sm hover:scale-105 transition-transform">
                    <Copy size={14} />
                  </button>
                </div>

                <button className="w-full py-2.5 bg-[#00AAFF] text-white text-[13px] font-bold rounded-lg flex items-center justify-center gap-1.5 shadow-sm hover:bg-[#33B5FF] transition-colors">
                  Visit {title || "Acen Seats"} <ExternalLink size={14} />
                </button>
              </div>
            </div>

          </div>

          {/* Bottom Home Indicator Line */}
          <div className="pb-2 pt-1 bg-white flex justify-center absolute bottom-0 inset-x-0 border-t border-gray-100">
            <div className="w-32 h-1 bg-slate-300 rounded-full" />
          </div>

        </div>
      </div>
    </div>
  );
};
