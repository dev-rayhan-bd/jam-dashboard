/* eslint-disable @typescript-eslint/no-explicit-any */
import { X, User, ShieldCheck, Calendar, Globe, Phone, Mail, Award, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const UserDetailsModal = ({ user, onClose }: any) => {
  if (!user) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in duration-300 flex flex-col max-h-[90vh]">
        
        {/* Blue Header Area */}
        <div className="bg-[#00AAFF] p-8 pb-14 flex flex-col items-center text-white relative">
          <button onClick={onClose} className="absolute right-6 top-6 bg-white/20 hover:bg-white/30 p-2 rounded-full transition-all">
            <X size={20} />
          </button>
          
          <div className="w-28 h-28 bg-white rounded-full p-1 shadow-xl mb-4 overflow-hidden">
            {user.image ? (
              <img src={user.image} alt={user.fullName ?? user.name ?? "avatar"} className="w-full h-full object-cover rounded-full" />
            ) : (
              <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center text-4xl font-black text-[#00AAFF] uppercase">
                {(user.fullName ?? user.name ?? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ?? "U").charAt(0)}
              </div>
            )}
          </div>

    <h3 className="text-2xl font-black tracking-tight">
  {(user.fullName ?? user.name ?? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()) || "Unknown"}
</h3>
          <p className="text-blue-50 font-bold opacity-90 tracking-[2px] uppercase text-xs mt-1">#{user.memberNumber ?? user.syndicateNo ?? "N/A"}</p>

          <div className={cn(
            "mt-4 px-6 py-1.5 rounded-full text-[12px] font-black shadow-lg uppercase",
            user.status === "Active" ? "bg-[#00D289] text-white" : "bg-red-400 text-white"
          )}>
            {user.status ?? "Unknown"}
          </div>
        </div>

        {/* Info Grid Area */}
        <div className="p-8 overflow-y-auto custom-scrollbar bg-white grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
<InfoItem 
  icon={<User size={16}/>} 
  label="Official Birth Name" 
  value={(user.fullName ?? user.name ?? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()) || "Unknown"} 
/>
          <InfoItem icon={<ShieldCheck size={16}/>} label="Syndicate ID" value={`#${user.memberNumber ?? user.syndicateNo ?? "N/A"}`} highlight />
          <InfoItem icon={<Mail size={16}/>} label="Email Address" value={user.email ?? "—"} />
          <InfoItem icon={<Phone size={16}/>} label="Phone Number" value={user.phoneNumber ?? user.phone ?? "—"} />
          <InfoItem icon={<Globe size={16}/>} label="Country / Region" value={user.country ?? "—"} />
          <InfoItem icon={<Calendar size={16}/>} label="Date of Birth" value={user.dob?.split('T')[0] ?? "—"} />
          <InfoItem icon={<Award size={16}/>} label="Points" value={`${user.shredPoints ?? 0}`} highlight />
          <InfoItem icon={<CreditCard size={16}/>} label="Subscription Plan" value={user.plan ?? "N/A"} />
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 flex justify-center border-t border-gray-100">
          <Button onClick={onClose} className="bg-[#00AAFF] hover:bg-[#0099EE] px-12 h-12 rounded-2xl font-black text-sm uppercase tracking-widest border-none">
            Close Member Profile
          </Button>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ icon, label, value, highlight }: any) => (
  <div className="flex gap-3 items-start border-b border-gray-50 pb-4">
    <div className="p-2 bg-blue-50 rounded-lg text-[#00AAFF] mt-1">{icon}</div>
    <div className="flex flex-col">
      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">{label}</span>
      <span className={cn("text-[15px] font-bold text-gray-700", highlight && "text-[#00AAFF]")}>{value}</span>
    </div>
  </div>
);