import { useEffect, useRef, useState } from "react";
import { Save, Loader2, X, Trophy, TrendingUp, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Link, useSearchParams, useLocation } from "react-router";
import {
  useCreateCompetitionMutation,
  useDeclareWinnerMutation,
  useGetLeaderboardQuery,
  useGetRunningCompetitionQuery,
  useUpdateCompetitionMutation,
  useGetAllCompetitionsQuery,
} from "@/redux/features/competition/competitionApi";
import { MobileCompetitionPreview } from "@/components/competitions/MobileCompetitionPreview";


const todayDate = new Date().toISOString().split("T")[0];

const ActiveCompetitionsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const [updateId, setUpdateId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [grandPrize, setGrandPrize] = useState("");
  const [ruleInput, setRuleInput] = useState("");
  const [rules, setRules] = useState<string[]>([]);
  const [startDate, setStartDate] = useState(todayDate);
  const [endDate, setEndDate] = useState(todayDate);
  const [entryEndDate, setEntryEndDate] = useState(todayDate);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: runningData } = useGetRunningCompetitionQuery();
  const runningComp = runningData?.data;

  const { data: leaderboardData, isFetching: leaderLoading } = useGetLeaderboardQuery(runningComp?._id ?? "", {
    skip: !runningComp?._id,
  });

  const [createComp, { isLoading: creating }] = useCreateCompetitionMutation();
  const [updateComp, { isLoading: updating }] = useUpdateCompetitionMutation();
  const [makeWinner] = useDeclareWinnerMutation();

  const handleAddRule = () => {
    if (ruleInput.trim()) {
      setRules([...rules, ruleInput.trim()]);
      setRuleInput("");
    }
  };

  // Pre-fill form if editing current competition
  const handleEditActive = () => {
    if (!runningComp) return;
    setUpdateId(runningComp._id);
    setTitle(runningComp.title);
    setDescription(runningComp.description);
    setGrandPrize(runningComp.grandPrize);
    setRules(runningComp.rules);
    setStartDate(runningComp.startDate.split('T')[0]);
    setEndDate(runningComp.endDate.split('T')[0]);
    setEntryEndDate(runningComp.entryEndDate.split('T')[0]);
    setImagePreview(runningComp.image);
  };

  useEffect(() => {
    if (location.state?.competition) {
      const comp = location.state.competition;
      setUpdateId(comp._id);
      setTitle(comp.title || "");
      setDescription(comp.description || "");
      setGrandPrize(comp.grandPrize || "");
      setRules(comp.rules || []);
      setStartDate(comp.startDate ? comp.startDate.split('T')[0] : "");
      setEndDate(comp.endDate ? comp.endDate.split('T')[0] : "");
      setEntryEndDate(comp.entryEndDate ? comp.entryEndDate.split('T')[0] : "");
      setImagePreview(comp.image || null);
      window.history.replaceState({}, document.title);
    } else {
      const editId = searchParams.get("editId");
      if (editId) {
        setUpdateId(editId);
      }
    }
  }, [location.state, searchParams]);

  const editId = searchParams.get("editId");
  const { data: allCompsData } = useGetAllCompetitionsQuery({ limit: 100 }, { skip: !editId || !!location.state?.competition });

  useEffect(() => {
    if (editId && allCompsData?.data?.result) {
      const comp = allCompsData.data.result.find((c: any) => c._id === editId);
      if (comp) {
        setUpdateId(comp._id);
        setTitle(comp.title || "");
        setDescription(comp.description || "");
        setGrandPrize(comp.grandPrize || "");
        setRules(comp.rules || []);
        setStartDate(comp.startDate ? comp.startDate.split('T')[0] : "");
        setEndDate(comp.endDate ? comp.endDate.split('T')[0] : "");
        setEntryEndDate(comp.entryEndDate ? comp.entryEndDate.split('T')[0] : "");
        setImagePreview(comp.image || null);
      }
    }
  }, [editId, allCompsData]);

  const resetForm = () => {
    setUpdateId(null);
    setTitle("");
    setDescription("");
    setGrandPrize("");
    setRules([]);
    setStartDate(todayDate);
    setEndDate(todayDate);
    setEntryEndDate(todayDate);
    setImageFile(null);
    setImagePreview(null);
    setSearchParams({});
  };

  const handleSave = async () => {
    if (!title || !grandPrize || !startDate || !endDate) return toast.error("Fill required fields");

    const isoStartDate = startDate ? new Date(startDate).toISOString() : "";
    const isoEndDate = endDate ? new Date(endDate).toISOString() : "";
    const isoEntryEndDate = entryEndDate ? new Date(entryEndDate).toISOString() : "";

    const formData = new FormData();
    const dataObj = { 
      title, 
      description, 
      grandPrize, 
      rules, 
      startDate: isoStartDate, 
      endDate: isoEndDate, 
      entryEndDate: isoEntryEndDate 
    };
    
    formData.append("data", JSON.stringify(dataObj));
    if (imageFile) formData.append("image", imageFile);

    try {
      const promise = updateId 
        ? updateComp({ id: updateId, data: formData }).unwrap() 
        : createComp(formData).unwrap();

      await toast.promise(promise, {
        loading: updateId ? 'Updating...' : 'Creating...',
        success: 'Competition saved successfully!',
        error: (err: any) => err?.data?.message || err?.data?.errorSources?.[0]?.message || err?.message || 'Failed to save competition'
      });
      resetForm();
    } catch (err) { console.error(err); }
  };

 const handleWinner = async (entryId: string) => {
    const promise = makeWinner(entryId).unwrap();

    toast.promise(promise, {
      loading: 'Declaring winner...',
      success: 'Winner announced & points awarded!',
      error: (err: any) => err?.data?.message || err?.data?.errorSources?.[0]?.message || err?.message || 'Action failed'
    });
  };

  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-[28px] font-black text-gray-900 tracking-tight">Active Competitions</h1>
          <p className="text-sm text-gray-500 font-medium">Manage live contest and leaderboard.</p>
        </div>
        <Link to="/competitions/manage">
          <Button variant="outline" className="border-[#00AAFF] text-[#00AAFF] rounded-xl font-bold h-11">Manage All Competitions</Button>
        </Link>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Section */}
        <div className="lg:col-span-7 bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-black text-gray-800 italic">{updateId ? "Edit Competition" : "Create New Competition"}</h2>
            {updateId && <button onClick={resetForm} className="text-xs font-bold text-red-400 flex items-center gap-1"><X size={14}/> Cancel Edit</button>}
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Title</label>
              <input value={title} onChange={(e)=>setTitle(e.target.value)} className="w-full h-11 px-4 border rounded-xl outline-none focus:ring-4 focus:ring-blue-100 font-bold text-gray-700" placeholder="Contest Title" />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Description</label>
              <textarea value={description} onChange={(e)=>setDescription(e.target.value)} className="w-full min-h-[90px] p-3 border rounded-xl outline-none focus:ring-4 focus:ring-blue-100 font-medium text-gray-700 resize-none" placeholder="Contest Description" />
            </div>
            
            <div className="space-y-1">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Grand Prize</label>
              <input value={grandPrize} onChange={(e)=>setGrandPrize(e.target.value)} className="w-full h-11 px-4 border rounded-xl outline-none focus:ring-4 focus:ring-blue-100 font-black text-[#00AAFF]" placeholder="e.g. $2000 NZD" />
            </div>

            <div className="grid grid-cols-3 gap-4">
               {/* Date Inputs */}
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Start Date</label>
                 <input type="date" value={startDate} onChange={(e)=>setStartDate(e.target.value)} className="w-full h-10 px-3 border rounded-lg text-sm font-bold" />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">End Date</label>
                 <input type="date" value={endDate} onChange={(e)=>setEndDate(e.target.value)} className="w-full h-10 px-3 border rounded-lg text-sm font-bold" />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Entry End</label>
                 <input type="date" value={entryEndDate} onChange={(e)=>setEntryEndDate(e.target.value)} className="w-full h-10 px-3 border rounded-lg text-sm font-bold" />
               </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Competition Rules</label>
              <div className="flex gap-2">
                <input value={ruleInput} onChange={(e)=>setRuleInput(e.target.value)} className="flex-1 h-11 px-4 border rounded-xl outline-none" placeholder="Add a rule..." />
                <Button onClick={handleAddRule} className="bg-[#00AAFF] rounded-xl"><Plus size={20}/></Button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {rules.map((r, i) => (
                  <span key={i} className="bg-blue-50 text-[#00AAFF] px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-2">
                    {r} <button onClick={()=>setRules(rules.filter((_, idx)=>idx!==i))}><X size={12}/></button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <Button onClick={handleSave} disabled={creating || updating} className="w-full bg-[#00AAFF] hover:bg-[#0099EE] h-14 rounded-2xl text-white font-black shadow-xl active:scale-95 transition-all">
            {creating || updating ? <Loader2 className="animate-spin" /> : <Save size={20} />}
            {updateId ? "Update Competition" : "Launch Competition"}
          </Button>
        </div>

        {/* Banner Section with Mobile Screen Preview */}
        <div className="lg:col-span-5 space-y-6">
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={(e)=>{
              const f = e.target.files?.[0];
              if(f) { 
                setImageFile(f); 
                setImagePreview(URL.createObjectURL(f)); 
              }
            }} 
          />

          <MobileCompetitionPreview 
            title={title}
            description={description}
            grandPrize={grandPrize}
            rules={rules}
            startDate={startDate}
            endDate={endDate}
            entryEndDate={entryEndDate}
            imagePreview={imagePreview}
            onFileSelectClick={() => fileInputRef.current?.click()}
            onRemoveImage={() => {
              setImageFile(null);
              setImagePreview(null);
            }}
          />

          {/* Current Active Badge */}
          {runningComp && (
            <div className="p-4 bg-green-50 rounded-2xl border border-green-100 flex justify-between items-center shadow-sm">
               <div>
                  <p className="text-[10px] font-black text-green-600 uppercase tracking-wider">Currently Running</p>
                  <p className="text-sm font-bold text-gray-800">{runningComp.title}</p>
               </div>
               <button onClick={handleEditActive} className="p-2.5 bg-white rounded-xl text-green-600 shadow-sm hover:scale-105 active:scale-95 transition-all" title="Edit Running Competition">
                 <Edit2 size={16}/>
               </button>
            </div>
          )}
        </div>
      </div>

      {/* Leaderboard Section */}
      <div className="mt-12 bg-[#F8FAFF] p-10 rounded-[40px] border border-blue-50 shadow-inner">
         <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
               <div className="p-3 bg-[#00AAFF] rounded-2xl text-white shadow-lg"><Trophy size={24}/></div>
               <div><h2 className="text-2xl font-black text-gray-800">Live Leaderboard</h2><p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Real-time Hearts count</p></div>
            </div>
            <div className="flex items-center gap-2 text-[#00D289] font-black text-sm animate-pulse"><TrendingUp size={18}/> LIVE NOW</div>
         </div>

         <div className="grid grid-cols-1 gap-4">
            {leaderLoading ? <div className="p-20 text-center font-bold text-gray-300">Loading Leaderboard...</div> : 
             leaderboardData?.data?.length === 0 ? <div className="p-20 text-center font-bold text-gray-300 italic">No entries yet. Be the first!</div> : 
             leaderboardData?.data?.map((entry, i) => (
                <div key={entry._id} className="bg-white p-5 rounded-3xl border border-gray-50 shadow-sm flex items-center justify-between group hover:border-[#00AAFF] transition-all">
                   <div className="flex items-center gap-5">
                      <span className={cn("text-xl font-black italic", i === 0 ? "text-yellow-500" : "text-gray-300")}>#{i + 1}</span>
                      <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center font-black text-[#00AAFF] text-xl uppercase">{(entry.user?.fullName?.[0] || entry.user?.firstName?.[0] || "U").toUpperCase()}</div>
                      <div>
                         <p className="text-lg font-black text-gray-800">{entry.user?.fullName || ((entry.user?.firstName || entry.user?.lastName) ? (entry.user.firstName + " " + entry.user.lastName).trim() : "Unknown User")} {entry.user?.memberNumber && <span className="text-[10px] text-gray-400 font-bold ml-2">#{entry.user.memberNumber}</span>}</p>
                         <p className="text-sm font-bold text-[#00AAFF]">{entry.designName}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-8">
                      <div className="text-right">
                         <p className="text-2xl font-black text-gray-800">{entry.heartCount}</p>
                         <p className="text-[10px] font-black text-gray-400 uppercase">Hearts</p>
                      </div>
                      <Button onClick={()=>handleWinner(entry._id)} className="bg-[#00D289] hover:bg-[#00B574] rounded-xl font-black text-xs uppercase tracking-widest px-6 border-none text-white h-11">Declare Winner</Button>
                   </div>
                </div>
             ))}
         </div>
      </div>
    </div>
  );
};

const Edit2 = ({ size, className }: any) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;

export default ActiveCompetitionsPage;