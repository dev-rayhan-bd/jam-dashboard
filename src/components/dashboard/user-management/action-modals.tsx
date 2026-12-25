import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ActionModalProps {
  type: 'block' | 'unblock';
  onClose: () => void;
  onConfirm: () => void;
}

export const ActionModal = ({ type, onClose, onConfirm }: ActionModalProps) => {
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      
      {type === 'block' ? (
        <div className="relative bg-white w-full max-w-sm rounded-[32px] p-8 text-center shadow-2xl animate-in zoom-in duration-200">
          <button onClick={onClose} className="absolute right-6 top-6 text-gray-400"><X size={20}/></button>
          <h3 className="text-xl font-black text-red-500 mb-4 mt-4 uppercase italic tracking-tighter">Are you sure !</h3>
          <p className="text-sm text-gray-500 mb-8 font-medium">Do you want to Block Users profile ?</p>
          <Button onClick={onConfirm} className="w-full bg-[#FF3B30] hover:bg-[#E03028] text-white font-black h-12 rounded-xl border-none">CONFIRM</Button>
        </div>
      ) : (
        <div className="relative bg-white w-full max-w-md rounded-[32px] p-10 text-center shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300">
          <h3 className="text-[22px] font-black text-gray-800 mb-8 leading-tight">Are you sure Unblock this <br/> User Profile ?</h3>
          <div className="space-y-3">
            <Button onClick={onConfirm} className="w-full bg-[#00AA55] text-white font-bold h-12 rounded-xl border-none">Yes</Button>
            <Button onClick={onClose} variant="outline" className="w-full h-12 rounded-xl font-bold border-gray-200 text-gray-400">No</Button>
          </div>
        </div>
      )}
    </div>
  );
};