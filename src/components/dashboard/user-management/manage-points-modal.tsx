import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useUpdateUserPointsMutation } from "@/redux/features/points/pointsApi";

interface ManagePointsModalProps {
  user: any;
  onClose: () => void;
}

export const ManagePointsModal = ({ user, onClose }: ManagePointsModalProps) => {
  const [action, setAction] = useState<"add" | "deduct" | "set">("add");
  const [points, setPoints] = useState<string>("");
  const [description, setDescription] = useState<string>("");

  const [updateUserPoints, { isLoading }] = useUpdateUserPointsMutation();

  const handleUpdatePoints = async () => {
    const pointsNum = Number(points);
    if (!points || isNaN(pointsNum) || pointsNum <= 0) {
      toast.error("Please enter a valid positive number for points.");
      return;
    }

    try {
      await updateUserPoints({
        id: user._id || user.id,
        data: {
          action,
          points: pointsNum,
          description: description.trim() || undefined,
        },
      }).unwrap();
      
      toast.success("Points updated successfully");
      onClose();
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || "Failed to update points");
    }
  };

  const currentPoints = user?.shredPoints || user?.points || 0;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="bg-[#00AAFF] p-6 text-white flex justify-between items-center">
          <h3 className="text-xl font-black">Manage Points for {user.name || user.firstName || "User"}</h3>
          <button onClick={onClose} className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6">
          <div className="mb-6 p-4 bg-[#F8FAFF] rounded-2xl flex justify-between items-center">
            <span className="font-bold text-gray-500 text-sm">Current Points</span>
            <span className="text-2xl font-black text-[#00AAFF]">{currentPoints}</span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Action Type</label>
              <div className="grid grid-cols-3 gap-2 mb-2">
                {(["add", "deduct", "set"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setAction(type)}
                    className={`py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      action === type
                        ? "bg-[#00AAFF] text-white shadow-md"
                        : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-gray-500 italic font-medium px-1">
                {action === "add" && "💡 Adds the specified amount to the user's current points."}
                {action === "deduct" && "💡 Subtracts the specified amount from the user's current points."}
                {action === "set" && "💡 Replaces the user's current points with this exact amount."}
              </p>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Points Amount</label>
              <input
                type="number"
                min="1"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                placeholder="Enter points amount"
                className="w-full px-4 py-3 bg-white border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-blue-100 focus:border-[#00AAFF] outline-none font-bold"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Description (Optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Reason for point adjustment..."
                rows={3}
                className="w-full px-4 py-3 bg-white border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-blue-100 focus:border-[#00AAFF] outline-none font-medium resize-none"
              />
            </div>
          </div>
        </div>

        <div className="p-6 bg-gray-50 flex justify-end gap-3 border-t border-gray-100">
          <Button onClick={onClose} variant="outline" className="px-6 rounded-xl font-bold h-12 border-gray-200 text-gray-500 hover:bg-gray-100">
            Cancel
          </Button>
          <Button 
            onClick={handleUpdatePoints}
            disabled={isLoading}
            className="bg-[#00AAFF] px-8 rounded-xl font-black h-12 hover:bg-blue-500 flex items-center gap-2"
          >
            {isLoading ? <Loader2 className="animate-spin" size={18} /> : null}
            Update Points
          </Button>
        </div>
      </div>
    </div>
  );
};
