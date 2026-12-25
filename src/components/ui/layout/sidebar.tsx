/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { 
  LayoutDashboard, Users, Trophy, Gift, Users2, Globe, 
  MessageSquare, Activity, Medal, UserCheck, 
  Settings, LogOut, ChevronDown, Info, ShieldCheck, FileText, User, Music, Bike, Lightbulb, Store, Share2, MonitorPlay, Crown, FileCheck, Megaphone, Headphones
} from "lucide-react";
import { cn } from "@/lib/utils";
import logo from "@/assets/syndicate final logo.png";
import { useAppDispatch } from "@/redux/hooks";
import { logout } from "@/redux/features/auth/authSlice";
import { toast } from "sonner";

export const Sidebar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    sessionStorage.removeItem("forgotEmail");
    sessionStorage.removeItem("forgotEmailOtp");
    toast.success("Logged out successfully.");
    navigate("/auth/login");
  };

  const menuItems = [
    { icon: LayoutDashboard, label: "Overview", path: "/" },
    { icon: Users, label: "User Management", path: "/users" },
    { icon: Megaphone, label: "Announcement Stories", path: "/announcements" },
    { icon: Trophy, label: "Weekly Prize", path: "/prize" },
    { icon: Gift, label: "Major Giveaway", path: "/giveaway" },
    { icon: Users2, label: "Crew Choice", path: "/crew" },
    { icon: Globe, label: "Un4seen World", path: "/world" },
    { icon: MonitorPlay, label: "Pending Channels", path: "/channel" },
    { icon: MessageSquare, label: "Report Message", path: "/reports" },
    { icon: Activity, label: "Active Competitions", path: "/competitions" },
    { icon: Music, label: "Music Management", path: "/music" },
    { icon: Medal, label: "Add Milestone Rewards", path: "/rewards" },
    // { icon: ImageIcon, label: "Upload Story", path: "/upload" },
    // { icon: Crown, label: "Syndicate Members", path: "/premium" },
    { icon: UserCheck, label: "Test Rider Programme", path: "/test-rider" },
    { icon: Bike, label: "Rate My Ride", path: "/rate-my-ride" },
    { icon: Lightbulb, label: "Idea Management", path: "/ideas" },
    { icon: Share2, label: "Social Share", path: "/social-share" },
    { icon: Store, label: "Product Curation", path: "/shopify" },
    { icon: Headphones, label: "Chat with Un4seen", path: "/support-chat" },
  ];

  return (
    <div className="w-72 h-screen bg-[#F0F8FF] flex flex-col border-r border-blue-50 fixed left-0 top-0 z-50">
      <div className="p-6 mb-2">
        <img src={logo} alt="Logo" className="h-10" />
      </div>

      <nav className="flex-1 overflow-y-auto px-4 space-y-1 custom-scrollbar pb-10">
        {menuItems.map((item) => (
          <Link
            key={item.label}
            to={item.path}
            className={cn(
              "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all",
              pathname === item.path 
                ? "bg-[#00AAFF] text-white shadow-md shadow-blue-200" 
                : "text-gray-600 hover:bg-white/50"
            )}
          >
            <item.icon size={18} />
            {item.label}
          </Link>
        ))}

        {/* --- Collapsible Settings Menu --- */}
        <div className="mt-1">
          <button 
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className={cn(
              "w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all",
              isSettingsOpen ? "bg-[#00AAFF] text-white" : "text-gray-600 hover:bg-white/50"
            )}
          >
            <div className="flex items-center gap-3">
              <Settings size={18} />
              Settings
            </div>
            <ChevronDown size={16} className={cn("transition-transform", isSettingsOpen && "rotate-180")} />
          </button>

          {isSettingsOpen && (
            <div className="mt-1 ml-4 space-y-1 animate-in fade-in slide-in-from-top-1 duration-200">
              <SubMenuItem icon={User} label="Profile Settings" path="/settings/profile" /> 
              <SubMenuItem icon={Info} label="About Us" path="/settings/about" />
              <SubMenuItem icon={ShieldCheck} label="Privacy Policy" path="/settings/privacy" />
              <SubMenuItem icon={FileText} label="Terms & Condition" path="/settings/terms" />
              <SubMenuItem icon={Crown} label="Syndicate Terms" path="/settings/syndicate-terms" />
              <SubMenuItem icon={FileCheck} label="Giveaway Terms" path="/settings/giveaway-terms" />
            </div>
          )}
        </div>
      </nav>

      <div className="p-4 border-t border-blue-100">
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#00AAFF] hover:bg-white w-full rounded-xl transition-all"
        >
          <LogOut size={18} />
          Log out
        </button>
      </div>
    </div>
  );
};

// Sub-menu helper component
const SubMenuItem = ({ icon: Icon, label, path }: any) => (
  <Link 
    to={path} 
    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-600 hover:text-[#00AAFF] hover:bg-white/50 rounded-lg transition-all"
  >
    <Icon size={16} />
    {label}
  </Link>
);