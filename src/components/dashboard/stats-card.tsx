import type { LucideIcon } from "lucide-react";


interface StatsCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  iconColor: string;
  bgColor: string;
}

export const StatsCard = ({ label, value, icon: Icon, iconColor, bgColor }: StatsCardProps) => (
  <div className="bg-white p-5 rounded-xl border border-gray-100 flex items-center gap-4 shadow-sm flex-1 min-w-[200px]">
    <div className={`${bgColor} p-3 rounded-lg`}>
      <Icon className={iconColor} size={24} />
    </div>
    <div>
      <p className="text-xs text-gray-500 font-medium">{label}</p>
      <h3 className="text-xl font-bold text-gray-800">{value}</h3>
    </div>
  </div>
);