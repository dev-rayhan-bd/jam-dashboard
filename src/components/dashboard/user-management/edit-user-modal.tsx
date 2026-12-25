/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { X, Save, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useUpdateUserProfileMutation } from "@/redux/features/user/userApi";

export const EditUserModal = ({ user, onClose }: any) => {
  const [formData, setFormData] = useState({
    fullName: user?.fullName ?? `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim(),
    email: user?.email ?? "",
    phoneNumber: user?.phoneNumber ?? user?.phone ?? "",
    country: user?.country ?? "",
    dob: user?.dob ?? "",
    memberNumber: user?.memberNumber ?? user?.syndicateNo ?? "",
    image: user?.image ?? "",
    shredPoints: user?.shredPoints ?? 0,
  });

  const [updateUserProfile, { isLoading }] = useUpdateUserProfileMutation();

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName ?? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
        email: user.email ?? "",
        phoneNumber: user.phoneNumber ?? user.phone ?? "",
        country: user.country ?? "",
        dob: user.dob ?? "",
        memberNumber: user.memberNumber ?? user.syndicateNo ?? "",
        image: user.image ?? "",
        shredPoints: user.shredPoints ?? 0,
      });
    }
  }, [user]);

  const handleUpdate = async () => {
    const [firstName, ...rest] = formData.fullName.trim().split(" ");
    const lastName = rest.join(" ");
    const payload = {
      fullName: formData.fullName,
      firstName,
      lastName,
      email: formData.email,
      phoneNumber: formData.phoneNumber,
      country: formData.country,
      dob: formData.dob,
      image: formData.image,
    };

    const { _id, memberNumber, createdAt, updatedAt, ...updateData } = payload as any;

    try {
      await updateUserProfile(updateData).unwrap();

      toast.success("Member profile updated successfully.");
      onClose();
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || "Failed to update member.");
    }
  };

  return (
    <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="bg-[#00AAFF] p-6 text-white flex justify-between items-center">
          <h3 className="text-xl font-black italic tracking-tight">Edit Member Profile</h3>
          <button onClick={onClose} className="bg-white/20 p-2 rounded-full transition-all"><X size={18}/></button>
        </div>
        
        <div className="p-8 space-y-5">
           <div className="bg-orange-50 p-3 rounded-xl border border-orange-100 flex gap-2 text-orange-600 mb-2">
              <AlertCircle size={18} className="shrink-0" />
              <p className="text-[11px] font-bold">Ensure the Birth Name matches the user's official legal documents.</p>
           </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Birth Name</label>
              <input value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="w-full h-11 px-4 bg-[#F8FAFF] border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 font-bold text-gray-700" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Syndicate No</label>
              <input value={formData.memberNumber} readOnly className="w-full h-11 px-4 bg-gray-100 border border-gray-100 rounded-xl cursor-not-allowed font-black text-[#00AAFF]" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
            <input value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full h-11 px-4 bg-[#F8FAFF] border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 font-bold" />
          </div>
<div className="space-y-1">
  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Date of Birth</label>
  <input 
    type="date" 
    value={formData.dob} 
    onChange={e => setFormData({...formData, dob: e.target.value})} 
    className="w-full h-11 px-4 bg-[#F8FAFF] border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 font-bold text-gray-700" 
  />
</div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
              <input value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} className="w-full h-11 px-4 bg-[#F8FAFF] border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 font-bold" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Country</label>
              <input value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} className="w-full h-11 px-4 bg-[#F8FAFF] border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 font-bold" />
            </div>
          </div>
        </div>

        <div className="p-6 bg-gray-50 flex justify-end gap-3 border-t border-gray-100">
          <button onClick={onClose} className="px-6 text-sm font-bold text-gray-400 hover:text-gray-600">Cancel</button>
          <Button onClick={handleUpdate} disabled={isLoading} className="bg-[#00AAFF] hover:bg-[#0099EE] px-8 h-11 rounded-xl font-bold gap-2 shadow-lg border-none disabled:opacity-50">
            <Save size={18} /> {isLoading ? "Saving..." : "Update Member"}
          </Button>
        </div>
      </div>
    </div>
  );
};