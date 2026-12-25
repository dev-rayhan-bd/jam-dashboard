import { useState } from "react";
import { Plus, X, Loader2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";

import { 
  useGetPendingChannelsQuery, 
  useReviewChannelMutation 
} from "@/redux/features/channel/channelApi";

const ChannelCreatePage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [selectedChannel, setSelectedChannel] = useState<any>(null);
  const [filter, setFilter] = useState("All");

  const queryStatus = filter === "All" ? undefined : filter.toLowerCase();

  const { data, isLoading, isError, refetch } = useGetPendingChannelsQuery(queryStatus);
  const [reviewChannel, { isLoading: isReviewing }] = useReviewChannelMutation();

  const channels = Array.isArray(data?.data) ? data.data : data?.data?.result ?? [];

  const handleAction = async (type: 'approved' | 'rejected', id: string) => {
    try {
      await toast.promise(
        reviewChannel({ id, data: { status: type } }).unwrap(),
        {
          loading: 'Processing review...',
          success: `Channel ${type} successfully!`,
          error: `Failed to ${type === 'approved' ? 'approve' : 'reject'} channel`,
        }
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateChannel = () => {
    if (!newChannelName) return toast.warning("Please enter a channel name");
    
    toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
      loading: 'Creating channel...',
      success: () => {
        setIsModalOpen(false);
        setNewChannelName("");
        return `Channel "${newChannelName}" created successfully!`;
      },
      error: 'Failed to create channel',
    });
  };

  if (isLoading) {
    return (
      <div className="animate-in fade-in duration-500 flex items-center justify-center min-h-[400px]">
        <div className="text-base font-bold text-gray-600 flex items-center gap-2">
          <Loader2 className="animate-spin" size={20} />
          Loading pending channels...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="animate-in fade-in duration-500 flex flex-col items-center justify-center min-h-[400px] gap-4 text-center">
        <p className="text-lg font-black text-gray-700">Unable to load pending channels.</p>
        <p className="text-sm text-gray-500">Please try again or refresh the page.</p>
        <button onClick={() => refetch()} className="px-5 py-3 rounded-xl bg-[#00AAFF] text-white font-bold">Retry</button>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      {/* Header */}
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-gray-800">Pending Channels</h1>
          <p className="text-sm text-gray-400">Review and approve new channels requested by users</p>
        </div>
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#00AAFF] hover:bg-[#0099EE] gap-2 h-11 px-6 rounded-xl text-white font-bold border-none shadow-lg shadow-blue-400/20"
        >
          <Plus size={18} strokeWidth={3} />
          Create New Channel
        </Button>
      </header>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-[24px] shadow-sm border border-gray-50 flex items-center justify-start mb-8 gap-4">
        <div className="flex gap-2">
          {["All", "Pending", "Approved", "Rejected"].map(t => (
            <button 
              key={t} 
              onClick={() => setFilter(t)} 
              className={cn(
                "px-6 py-2.5 rounded-xl text-sm font-black transition-all", 
                filter === t ? "bg-[#00AAFF] text-white shadow-lg" : "bg-white text-gray-400 border hover:bg-gray-50"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-[32px] shadow-sm border border-gray-50 overflow-hidden flex flex-col min-h-[500px]">
        <Table>
          <TableHeader className="bg-[#EBF5FF]">
            <TableRow className="hover:bg-transparent border-none">
              <TableHead className="w-16 px-6 font-bold text-gray-500">#</TableHead>
              <TableHead className="px-6 font-bold text-gray-500">Creator</TableHead>
              <TableHead className="px-6 font-bold text-gray-500">Phone Number</TableHead>
              <TableHead className="px-6 font-bold text-gray-500">Country</TableHead>
              <TableHead className="px-6 font-bold text-gray-500">Channel Name</TableHead>
              <TableHead className="px-6 font-bold text-gray-500">Status</TableHead>
              <TableHead className="px-6 font-bold text-gray-500 text-center">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {channels.map((row: any, index: number) => (
              <TableRow key={row._id} className="border-gray-50 hover:bg-gray-50/50 transition-colors">
                <TableCell className="px-6 py-5 font-bold text-gray-300">{index + 1}</TableCell>
                <TableCell className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-black text-[#00AAFF] overflow-hidden">
                      {row.creator?.image ? (
                        <img src={row.creator.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        row.creator?.firstName?.charAt(0) || "U"
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800 leading-none mb-1">
                        {row.creator?.firstName} {row.creator?.lastName}
                      </p>
                      <p className="text-[10px] text-gray-400">{row.creator?.email || "No Email"}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-5 text-sm font-medium text-gray-600">{row.creator?.phoneNumber || "N/A"}</TableCell>
                <TableCell className="px-6 py-5 text-sm text-gray-600">{row.creator?.country || "N/A"}</TableCell>
                <TableCell className="px-6 py-5 text-sm font-bold text-gray-700">{row.name}</TableCell>
                <TableCell className="px-6 py-5">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                    row.approvalStatus === 'approved' ? 'bg-green-50 text-green-500' :
                    row.approvalStatus === 'rejected' ? 'bg-red-50 text-red-500' :
                    'bg-yellow-50 text-yellow-600'
                  )}>
                    {row.approvalStatus || 'pending'}
                  </span>
                </TableCell>
                <TableCell className="px-6 py-5">
                  <div className="flex justify-center items-center gap-2">
                    <button 
                      onClick={() => setSelectedChannel(row)}
                      className="p-1.5 bg-blue-50 text-[#00AAFF] rounded-lg hover:bg-[#00AAFF] hover:text-white transition-all"
                      title="View Details"
                    >
                      <Eye size={16} />
                    </button>
                    {(!row.approvalStatus || row.approvalStatus === 'pending') && (
                      <>
                        <button 
                          onClick={() => handleAction('approved', row._id)}
                          disabled={isReviewing}
                          className="px-4 py-1.5 rounded-full text-[10px] font-bold bg-green-50 text-green-500 hover:bg-green-100 transition-colors disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleAction('rejected', row._id)}
                          disabled={isReviewing}
                          className="px-4 py-1.5 rounded-full text-[10px] font-bold bg-red-50 text-red-400 hover:bg-red-100 transition-colors disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {channels.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="h-[300px] text-center">
                  <div className="flex flex-col items-center justify-center text-gray-300">
                    <p className="text-lg font-black italic">No pending channels found</p>
                    <p className="text-sm text-gray-400 mt-2">Check back later when users request new channels.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* --- CHANNEL DETAILS MODAL --- */}
      {selectedChannel && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/30 backdrop-blur-sm" 
            onClick={() => setSelectedChannel(null)} 
          />
          <div className="relative bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="bg-[#00AAFF] p-6 flex justify-between items-center text-white">
              <h3 className="text-xl font-black flex items-center gap-2">
                Channel Details
              </h3>
              <button 
                onClick={() => setSelectedChannel(null)}
                className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase">Channel Name</p>
                <p className="text-lg font-black text-gray-800">{selectedChannel.name}</p>
              </div>
              
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase">Description</p>
                <p className="text-sm font-medium text-gray-600 bg-gray-50 p-3 rounded-xl mt-1 min-h-[60px]">
                  {selectedChannel.description || "No description provided."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase">Type</p>
                  <p className="text-sm font-bold text-gray-800 capitalize">{selectedChannel.type || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase">Members Count</p>
                  <p className="text-sm font-bold text-gray-800">{selectedChannel.members?.length || 0}</p>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 mt-4">
                <p className="text-xs font-bold text-gray-400 uppercase mb-3">Creator Info</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-blue-50 overflow-hidden flex items-center justify-center text-[#00AAFF] font-black border border-blue-100">
                    {selectedChannel.creator?.image ? (
                      <img src={selectedChannel.creator.image} alt="Creator" className="w-full h-full object-cover" />
                    ) : (
                      selectedChannel.creator?.firstName?.charAt(0) || "U"
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-black text-gray-800">
                      {selectedChannel.creator?.firstName} {selectedChannel.creator?.lastName}
                    </p>
                    <p className="text-[11px] font-bold text-gray-400">{selectedChannel.creator?.email}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-gray-50 flex gap-3 justify-end border-t border-gray-100">
              <Button 
                onClick={() => {
                  handleAction('rejected', selectedChannel._id);
                  setSelectedChannel(null);
                }}
                disabled={isReviewing}
                variant="outline"
                className="bg-white border-red-100 text-red-500 hover:bg-red-50 font-bold px-6 rounded-xl"
              >
                Reject
              </Button>
              <Button 
                onClick={() => {
                  handleAction('approved', selectedChannel._id);
                  setSelectedChannel(null);
                }}
                disabled={isReviewing}
                className="bg-[#00AAFF] hover:bg-[#0099EE] text-white font-bold px-6 rounded-xl"
              >
                Approve Channel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* --- CREATE CHANNEL MODAL (Legacy/Optional) --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/30 backdrop-blur-sm" 
            onClick={() => setIsModalOpen(false)} 
          />
          <div className="relative bg-white w-full max-w-sm rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-white">
              <h3 className="text-xl font-black text-gray-800 flex items-center gap-2">
                <Plus className="text-[#00AAFF]" size={22} strokeWidth={3} />
                Channel Create
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="bg-[#00AAFF] text-white p-1 rounded-full shadow-lg shadow-blue-200"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-8">
              <div className="space-y-3 mb-8 text-left">
                <label className="text-sm font-bold text-gray-700 ml-1">Channel Name</label>
                <input 
                  type="text" 
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="Kawasaki KLX140"
                  className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-medium text-gray-700 transition-all shadow-sm"
                />
              </div>

              <Button 
                onClick={handleCreateChannel}
                className="w-full bg-[#00AAFF] hover:bg-[#0099EE] h-12 rounded-xl text-white font-bold border-none shadow-lg shadow-blue-400/20"
              >
                Create
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChannelCreatePage;