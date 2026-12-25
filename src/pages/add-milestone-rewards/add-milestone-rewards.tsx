import { useState, useEffect } from "react";
import {
  LogIn, User, Share2, Star, Bike, Cake,
  Users, Gift, ShieldCheck, DollarSign,
  Save, Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  useGetPointsSettingsQuery,
  useUpdatePointsSettingsMutation,
} from "@/redux/features/points/pointsApi";

// ─── Types ───────────────────────────────────────────────────────────────────

type SettingsState = {
  daily_login: number
  profile_completion: number
  social_share: number
  google_review: number
  bike_winner: number
  birthday_bonus: number
  referral_sender: number
  referral_receiver: number
  redeem_threshold: number
  redeem_value_nzd: number
}

const DEFAULT_SETTINGS: SettingsState = {
  daily_login: 0,
  profile_completion: 0,
  social_share: 0,
  google_review: 0,
  bike_winner: 0,
  birthday_bonus: 0,
  referral_sender: 0,
  referral_receiver: 0,
  redeem_threshold: 0,
  redeem_value_nzd: 0,
};

// ─── Reward Point Config ─────────────────────────────────────────────────────

const REWARD_FIELDS: { key: keyof SettingsState; label: string; icon: React.ReactNode; color: string }[] = [
  { key: "daily_login",        label: "Daily Login",         icon: <LogIn  size={18}/>, color: "text-violet-500 bg-violet-50" },
  { key: "profile_completion", label: "Profile Completion",  icon: <User   size={18}/>, color: "text-blue-500 bg-blue-50"    },
  { key: "social_share",       label: "Social Share",        icon: <Share2 size={18}/>, color: "text-cyan-500 bg-cyan-50"    },
  { key: "google_review",      label: "Google Review",       icon: <Star   size={18}/>, color: "text-yellow-500 bg-yellow-50"},
  { key: "bike_winner",        label: "Bike Winner",         icon: <Bike   size={18}/>, color: "text-orange-500 bg-orange-50"},
  { key: "birthday_bonus",     label: "Birthday Bonus",      icon: <Cake   size={18}/>, color: "text-pink-500 bg-pink-50"   },
];

const REFERRAL_FIELDS: { key: keyof SettingsState; label: string; sub: string; icon: React.ReactNode }[] = [
  { key: "referral_sender",   label: "Referral Sender",   sub: "Points awarded to the person who refers",   icon: <Gift  size={18}/> },
  { key: "referral_receiver", label: "Referral Receiver", sub: "Points awarded to the new member",          icon: <Users size={18}/> },
];

const REDEEM_FIELDS: { key: keyof SettingsState; label: string; sub: string; icon: React.ReactNode; prefix?: string }[] = [
  { key: "redeem_threshold", label: "Redeem Threshold",  sub: "Minimum points required to redeem",  icon: <ShieldCheck size={18}/> },
  { key: "redeem_value_nzd", label: "Redeem Value (NZD)", sub: "Discount in NZD per redemption",   icon: <DollarSign  size={18}/>, prefix: "$" },
];

// ─── Main Component ───────────────────────────────────────────────────────────

const AddMilestoneRewards = () => {
  const { data, isLoading, isFetching } = useGetPointsSettingsQuery();
  const [updateSettings] = useUpdatePointsSettingsMutation();

  const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);

  // Pre-fill form from API data
  useEffect(() => {
    if (data?.data) {
      setSettings({
        daily_login:        data.data.daily_login        ?? 0,
        profile_completion: data.data.profile_completion ?? 0,
        social_share:       data.data.social_share       ?? 0,
        google_review:      data.data.google_review      ?? 0,
        bike_winner:        data.data.bike_winner        ?? 0,
        birthday_bonus:     data.data.birthday_bonus     ?? 0,
        referral_sender:    data.data.referral_sender    ?? 0,
        referral_receiver:  data.data.referral_receiver  ?? 0,
        redeem_threshold:   data.data.redeem_threshold   ?? 0,
        redeem_value_nzd:   data.data.redeem_value_nzd   ?? 0,
      });
    }
  }, [data]);

  const set = (key: keyof SettingsState, value: string) => {
    setSettings(prev => ({ ...prev, [key]: Number(value) }));
  };

  const handleSave = () => {
    toast.promise(updateSettings(settings).unwrap(), {
      loading: "Saving point configurations…",
      success: "All configurations saved successfully! 🎉",
      error: (err) => err?.data?.message || "Failed to update settings.",
    });
  };

  // ── Full-page loader while fetching ──
  if (isLoading || isFetching) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center">
            <Settings2 size={36} className="text-[#00AAFF] animate-spin" style={{ animationDuration: "3s" }} />
          </div>
          <div className="absolute inset-0 rounded-full border-4 border-[#00AAFF]/30 border-t-[#00AAFF] animate-spin" />
        </div>
        <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] animate-pulse">
          Loading Point Configuration…
        </p>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-[960px]">

      {/* Header */}
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 bg-[#00AAFF] rounded-2xl text-white shadow-lg shadow-blue-300/40">
            <Settings2 size={22} />
          </div>
          <h1 className="text-[28px] font-black text-gray-900 tracking-tight">Point Configuration Hub</h1>
        </div>
        <p className="text-sm text-gray-500 font-medium ml-1">
          Set how many Shred Points users earn for each action and configure redemption rules.
        </p>
      </header>

      {/* ── SECTION 1: Reward Point Values ─────────────────────────────── */}
      <section className="mb-8 bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
        <SectionHeader
          icon={<Star size={20} />}
          iconBg="bg-[#00AAFF]"
          title="Reward Point Values"
          subtitle="Points earned per qualifying action"
        />
        <div className="p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {REWARD_FIELDS.map(({ key, label, icon, color }) => (
            <PointInput
              key={key}
              label={label}
              icon={icon}
              iconColor={color}
              value={settings[key]}
              onChange={(v) => set(key, v)}
            />
          ))}
        </div>
      </section>

      {/* ── SECTION 2: Referral Program ─────────────────────────────────── */}
      <section className="mb-8 bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
        <SectionHeader
          icon={<Users size={20} />}
          iconBg="bg-emerald-500"
          title="Referral Programme"
          subtitle="Points awarded when a member refers a new user"
        />
        <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {REFERRAL_FIELDS.map(({ key, label, sub, icon }) => (
            <PointInput
              key={key}
              label={label}
              subtitle={sub}
              icon={icon}
              iconColor="text-emerald-500 bg-emerald-50"
              value={settings[key]}
              onChange={(v) => set(key, v)}
            />
          ))}
        </div>
      </section>

      {/* ── SECTION 3: Redemption Rules ─────────────────────────────────── */}
      <section className="mb-10 bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
        <SectionHeader
          icon={<Gift size={20} />}
          iconBg="bg-amber-500"
          title="Redemption Rules"
          subtitle="Control how and when points can be redeemed"
        />
        <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {REDEEM_FIELDS.map(({ key, label, sub, icon, prefix }) => (
            <PointInput
              key={key}
              label={label}
              subtitle={sub}
              icon={icon}
              iconColor="text-amber-500 bg-amber-50"
              value={settings[key]}
              onChange={(v) => set(key, v)}
              prefix={prefix}
            />
          ))}
        </div>
      </section>

      {/* ── Save Button ──────────────────────────────────────────────────── */}
      <div className="flex justify-center pb-16">
        <Button
          onClick={handleSave}
          className="bg-[#00AAFF] hover:bg-[#0099EE] gap-3 h-14 px-16 rounded-2xl text-white font-black border-none shadow-xl shadow-blue-400/30 transition-all active:scale-95 text-sm uppercase tracking-widest"
        >
          <Save size={20} />
          Save All Configurations
        </Button>
      </div>
    </div>
  );
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const SectionHeader = ({
  icon, iconBg, title, subtitle,
}: {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
}) => (
  <div className="bg-[#F8FAFF] p-6 border-b border-gray-50 flex items-center gap-4">
    <div className={`p-2.5 ${iconBg} rounded-xl text-white shadow-md`}>{icon}</div>
    <div>
      <h2 className="text-lg font-black text-gray-800 tracking-tight leading-none mb-0.5">{title}</h2>
      <p className="text-xs text-gray-400 font-medium">{subtitle}</p>
    </div>
  </div>
);

const PointInput = ({
  label, subtitle, icon, iconColor, value, onChange, prefix,
}: {
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
  iconColor: string;
  value: number;
  onChange: (v: string) => void;
  prefix?: string;
}) => (
  <div className="space-y-2 group">
    <div className="flex items-center gap-2">
      <span className={`p-1.5 rounded-lg ${iconColor} transition-all group-hover:scale-110`}>{icon}</span>
      <label className="text-xs font-black text-gray-600 uppercase tracking-wider">{label}</label>
    </div>
    {subtitle && <p className="text-[11px] text-gray-400 font-medium ml-1">{subtitle}</p>}
    <div className="relative">
      {prefix && (
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-gray-400">{prefix}</span>
      )}
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full h-11 border border-gray-200 rounded-xl outline-none bg-white
          focus:ring-4 focus:ring-blue-100 focus:border-[#00AAFF]
          font-black text-[#00AAFF] transition-all
          ${prefix ? "pl-8 pr-4" : "px-4"}`}
      />
    </div>
  </div>
);

export default AddMilestoneRewards;