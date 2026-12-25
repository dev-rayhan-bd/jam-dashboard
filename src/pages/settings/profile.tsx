/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useRef, useEffect, type ChangeEvent, type FormEvent } from "react";
import { Camera, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { updateUser, logout, useCurrentUser } from "@/redux/features/auth/authSlice";
import { useChangePasswordMutation, useUpdateUserProfileMutation } from "@/redux/features/user/userApi";

const ProfileSettingsPage = () => {
  const user = useAppSelector(useCurrentUser);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"edit" | "password">("edit");
  const [birthName, setBirthName] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Password States
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [updateProfile] = useUpdateUserProfileMutation();
  const [changePass] = useChangePasswordMutation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setBirthName(user.fullName || user.name || "");
      setImagePreview(user.image || user.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Maria");
    }
  }, [user]);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const formData = new FormData();
    formData.append("data", JSON.stringify({ fullName: birthName }));
    if (fileInputRef.current?.files?.[0]) {
      formData.append("image", fileInputRef.current.files[0]);
    }

    try {
      const res = await updateProfile(formData).unwrap();
      dispatch(updateUser({ fullName: res.data.fullName, image: res.data.image }));
      toast.success("Profile updated successfully!");
    } catch (err: any) {
      toast.error(err?.data?.message || "Update failed");
    } finally { setIsSaving(false); }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return toast.error("Passwords don't match");
    setIsSaving(true);

    try {

      await changePass({ oldPassword, newPassword }).unwrap();
      toast.success("Password changed successfully! Please login again.");
      setOldPassword(""); setNewPassword(""); setConfirmPassword("");
      dispatch(logout());
      navigate("/login");
    } catch (err: any) {
      toast.error(err?.data?.message || "Change password failed");
    } finally { setIsSaving(false); }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col items-center">
      <div className="w-full max-w-[800px] bg-[#00AAFF] rounded-[32px] p-8 flex items-center gap-6 text-white mb-10 shadow-xl">
        <div className="relative">
          <div className="w-24 h-24 rounded-full border-4 border-white overflow-hidden bg-white/20 shadow-lg">
            <img src={imagePreview} className="w-full h-full object-cover" alt="Profile" />
          </div>
          <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 bg-white p-1.5 rounded-full text-[#00AAFF] shadow-lg hover:scale-110 transition-all"><Camera size={14} strokeWidth={3} /></button>
          <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
        </div>
        <div>
          <h2 className="text-2xl font-black">{birthName || "Admin"}</h2>
          <p className="opacity-80 font-bold uppercase tracking-widest text-xs">#{user?.memberNumber || '0001'}</p>
        </div>
      </div>

      <div className="flex gap-8 mb-10 border-b border-gray-100 justify-center w-full max-w-[400px]">
        <button onClick={() => setActiveTab("edit")} className={cn("pb-3 text-sm font-bold border-b-2 transition-all", activeTab === "edit" ? "border-[#00AAFF] text-[#00AAFF]" : "border-transparent text-gray-400")}>Edit Profile</button>
        <button onClick={() => setActiveTab("password")} className={cn("pb-3 text-sm font-bold border-b-2 transition-all", activeTab === "password" ? "border-[#00AAFF] text-[#00AAFF]" : "border-transparent text-gray-400")}>Security</button>
      </div>

      <div className="w-full max-w-[400px]">
        {activeTab === "edit" ? (
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-gray-400 uppercase ml-1">Official Birth Name</label>
              <input value={birthName} onChange={(e) => setBirthName(e.target.value)} className="w-full h-11 px-4 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-100 font-bold" />
            </div>
            <Button disabled={isSaving} className="w-full bg-[#00AAFF] h-12 rounded-xl font-bold border-none shadow-lg">{isSaving ? <Loader2 className="animate-spin" /> : "Save & Update"}</Button>
          </form>
        ) : (
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <PasswordField label="Current Password" value={oldPassword} onChange={setOldPassword} show={showOldPass} onToggle={() => setShowOldPass(!showOldPass)} />
            <PasswordField label="New Password" value={newPassword} onChange={setNewPassword} show={showNewPass} onToggle={() => setShowNewPass(!showNewPass)} />
            <PasswordField label="Confirm New Password" value={confirmPassword} onChange={setConfirmPassword} show={showConfirmPass} onToggle={() => setShowConfirmPass(!showConfirmPass)} />
            <Button disabled={isSaving} className="w-full bg-[#00AAFF] h-12 rounded-xl font-bold border-none shadow-lg mt-4">{isSaving ? <Loader2 className="animate-spin" /> : "Update Password"}</Button>
          </form>
        )}
      </div>
    </div>
  );
};

const PasswordField = ({ label, value, onChange, show, onToggle }: any) => (
  <div className="space-y-2 text-left">
    <label className="text-xs font-black text-gray-400 uppercase ml-1">{label}</label>
    <div className="relative">
      <input type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} placeholder="***********" className="w-full h-11 px-4 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-100 font-bold" />
      <button type="button" onClick={onToggle} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#00AAFF]">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
    </div>
  </div>
);

export default ProfileSettingsPage;