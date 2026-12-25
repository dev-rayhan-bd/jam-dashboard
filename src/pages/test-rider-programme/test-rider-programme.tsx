import { useState } from "react";
import { Maximize2, Check, X, Loader2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGetTestRidersQuery, useReviewRiderMutation } from "@/redux/features/user/userApi";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const TestRiderProgramme = () => {
  const { data: ridersRes, isLoading } = useGetTestRidersQuery();
  const [reviewRider] = useReviewRiderMutation();
  const [selectedRider, setSelectedRider] = useState<any>(null);

  const riders = ridersRes?.data ?? [];

  const handleReview = async (id: string, status: string) => {
    try {
      await reviewRider({ id, status }).unwrap();
      toast.success(`Application marked as ${status}`);
      setSelectedRider(null);
    } catch (err) { toast.error("Action failed"); }
  };

  return (
    <div className="animate-in fade-in">
      <header className="mb-8"><h1 className="text-2xl font-black text-gray-800">Test Rider Programme</h1></header>
      <div className="bg-white rounded-[32px] shadow-sm border border-gray-50 overflow-hidden">
        <Table>
          <TableHeader className="bg-[#EBF5FF]">
            <TableRow className="border-none">
                <TableHead className="px-6 font-bold text-gray-600">Birth Name</TableHead>
                <TableHead className="px-6 font-bold text-gray-600">Phone</TableHead>
                <TableHead className="px-6 font-bold text-gray-600">Status</TableHead>
                <TableHead className="px-6 font-bold text-gray-600 text-center">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={4} className="text-center py-20"><Loader2 className="animate-spin inline text-[#00AAFF]"/></TableCell></TableRow> : 
             riders.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center py-20 text-gray-300">No applications yet.</TableCell></TableRow> :
             riders.map((r: any) => (
              <TableRow key={r._id} className="hover:bg-blue-50/20 transition-all">
               <TableCell className="px-6 py-5">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-black text-[#00AAFF] uppercase overflow-hidden">
          {r.user?.image ? <img src={r.user.image} className="w-full h-full object-cover"/> : (r.user?.fullName || r.user?.firstName || "U")[0]}
        </div>
        <div>
        
          <p className="text-sm font-bold text-gray-800 leading-none mb-1">
            {r.user?.fullName || `${r.user?.firstName ?? ""} ${r.user?.lastName ?? ""}`.trim() || "Unknown Rider"}
          </p>
          <p className="text-[10px] text-gray-400 font-medium">{r.user?.email}</p>
        </div>
      </div>
    </TableCell>
                <TableCell className="px-6 text-gray-500">{r.user?.phoneNumber}</TableCell>
                <TableCell className="px-6"><span className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase", r.status === 'accepted' ? "bg-green-50 text-green-500" : r.status === 'pending' ? "bg-blue-50 text-[#00AAFF]" : "bg-red-50 text-red-400")}>{r.status}</span></TableCell>
                <TableCell className="text-center"><button onClick={() => setSelectedRider(r)} className="p-2 bg-blue-50 text-[#00AAFF] rounded-xl hover:bg-[#00AAFF] hover:text-white transition-all"><Maximize2 size={16}/></button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {selectedRider && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedRider(null)} />
          <div className="relative bg-white w-full max-w-xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in duration-300 flex flex-col">
             <div className="bg-[#00AAFF] p-6 text-white flex justify-between items-center">
                <h3 className="text-xl font-black italic">Application: {selectedRider.user?.fullName}</h3>
                <button onClick={() => setSelectedRider(null)} className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-all"><X size={18}/></button>
             </div>
             <div className="p-8">
                <div className="grid grid-cols-3 gap-4 mb-6 bg-gray-50 p-4 rounded-2xl">
                    <div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Phone Number</span>
                        <span className="text-sm font-bold text-gray-700">{selectedRider.number || "—"}</span>
                    </div>
                    <div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Age</span>
                        <span className="text-sm font-bold text-gray-700">{selectedRider.age || "—"}</span>
                    </div>
                    <div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Bike Type</span>
                        <span className="text-sm font-bold text-gray-700">{selectedRider.bikeType || "—"}</span>
                    </div>
                </div>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Member Statement</span>
                <div className="p-5 bg-gray-50 rounded-2xl mt-2 mb-8 text-sm italic text-gray-600 leading-relaxed whitespace-pre-wrap">"{selectedRider.applicationText}"</div>
                <div className="grid grid-cols-2 gap-4">
                    <Button onClick={() => handleReview(selectedRider._id, 'accepted')} className="h-14 bg-green-500 hover:bg-green-600 text-white font-black rounded-2xl border-none uppercase text-xs tracking-widest"><Check size={18} className="mr-2"/> Approve</Button>
                    <Button onClick={() => handleReview(selectedRider._id, 'rejected')} className="h-14 bg-red-500 hover:bg-red-600 text-white font-black rounded-2xl border-none uppercase text-xs tracking-widest"><X size={18} className="mr-2"/> Reject</Button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestRiderProgramme;