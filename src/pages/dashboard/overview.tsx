/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo, useEffect } from "react";
import { Users, UserCheck, UserX, Crown, ChevronDown, X, Eye, Loader2, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useGetDashboardStatsQuery } from "@/redux/features/admin/adminApi";
import { useGetAllQuotesQuery, useBulkUpsertQuotesMutation, useDeleteQuoteMutation } from "@/redux/features/motivational-quotes/motivationalQuotesApi";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// --- DYNAMIC YEAR LOGIC: Current Year down to 2026 ---
const currentYear = new Date().getFullYear(); 
const startYear = 2026;
const YEAR_OPTIONS = Array.from(
  { length: currentYear - startYear + 2 }, 
  (_, i) => (currentYear - i).toString()
);

const OverviewPage = () => {
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const [previewQuote, setPreviewQuote] = useState<any>(null);

  // --- Motivational Quotes State ---
  const [activeTabId, setActiveTabId] = useState("tab1");
  const [quotes, setQuotes] = useState<Array<{day: number, text: string, _id?: string}>>(() => 
    Array.from({ length: 31 }, (_, i) => ({ day: i + 1, text: "" }))
  );

  const { data: quotesRes } = useGetAllQuotesQuery();
  const [bulkUpsert, { isLoading: isSavingQuotes }] = useBulkUpsertQuotesMutation();
  const [deleteQuote] = useDeleteQuoteMutation();

  useEffect(() => {
    const fetchedQuotes = quotesRes?.data?.result;
    if (fetchedQuotes && Array.isArray(fetchedQuotes)) {
      setQuotes(prev => {
        const newQuotes = [...prev];
        fetchedQuotes.forEach((q: any) => {
          const idx = newQuotes.findIndex(x => x.day === q.day);
          if (idx !== -1) newQuotes[idx] = { ...newQuotes[idx], _id: q._id, text: q.text || "" };
        });
        return newQuotes;
      });
    }
  }, [quotesRes]);

  const handleDeleteQuote = async (day: number, id?: string) => {
    if (id) {
      toast("Delete this quote?", {
        action: {
          label: "Confirm",
          onClick: async () => {
            await toast.promise(deleteQuote(id).unwrap(), {
              loading: "Deleting quote...",
              success: () => {
                setQuotes(prev => prev.map(q => q.day === day ? { day, text: "" } : q));
                return "Quote deleted successfully!";
              },
              error: "Failed to delete quote."
            });
          }
        }
      });
    } else {
      setQuotes(prev => prev.map(q => q.day === day ? { day, text: "" } : q));
    }
  };

  const handleSaveQuotes = async () => {
    try {
      const payload = quotes.filter(q => q.text.trim().length > 0);
      await toast.promise(bulkUpsert(payload).unwrap(), {
        loading: "Saving quotes...",
        success: "Quotes saved successfully!",
        error: (err: any) => err?.data?.message || err?.message || "Failed to save quotes."
      });
    } catch (e) {
      console.error(e);
    }
  };

  const QUOTE_TABS = [
    { id: 'tab1', label: 'DAYS 1-10' },
    { id: 'tab2', label: 'DAYS 11-20' },
    { id: 'tab3', label: 'DAYS 21-31' }
  ];

  const filteredQuotes = useMemo(() => {
    if (activeTabId === 'tab1') return quotes.slice(0, 10);
    if (activeTabId === 'tab2') return quotes.slice(10, 20);
    if (activeTabId === 'tab3') return quotes.slice(20, 31);
    return quotes;
  }, [activeTabId, quotes]);

  // --- API Integration (Matched with your JSON) ---
  const { data: statsRes, isLoading, isError, error } = useGetDashboardStatsQuery(
    { year: selectedYear },
    { refetchOnMountOrArgChange: true }
  );

  useEffect(() => {
    if (isError) {
      toast.error((error as any)?.data?.message || "Failed to load dashboard data");
    }
  }, [isError, error]);


  const topStats = statsRes?.data?.topStats;
  const charts = statsRes?.data?.charts;

  // Chart data — recomputes only when API data changes
  const userGrowthData = useMemo(() => charts?.monthlyUserGrowth ?? [], [charts]);
  const premiumOverviewData = useMemo(() => charts?.premiumUsersOverview ?? [], [charts]);

  const formatNumber = (n?: number) => n == null ? "0" : n.toLocaleString();

  return (
    <div className="animate-in fade-in duration-500 pb-10">
      {/* --- Header --- */}
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-[28px] font-black text-gray-900 tracking-tight">Admin Dashboard</h1>
          <p className="text-sm text-gray-400 font-medium italic">Monitor and analyse Syndicate stats for {selectedYear}</p>
        </div>
        
        {/* Dynamic Year Selector */}
        <div className="relative group">
          <button className="flex items-center gap-2 bg-white border border-gray-100 px-5 py-2.5 rounded-xl font-bold text-gray-600 shadow-sm hover:border-[#00AAFF] transition-all">
            {selectedYear} <ChevronDown size={18} className="text-gray-400" />
          </button>
          <div className="absolute right-0 mt-2 w-36 bg-white border border-gray-50 rounded-2xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 p-1">
            {YEAR_OPTIONS.map(y => (
              <button 
                key={y} 
                onClick={() => setSelectedYear(y)} 
                className={cn(
                  "w-full text-left px-4 py-2 text-sm rounded-lg transition-all",
                  y === selectedYear ? "bg-blue-50 text-[#00AAFF] font-bold" : "hover:bg-gray-50 text-gray-500"
                )}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* --- Stats Cards (Matched with topStats JSON) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {isLoading ? Array.from({length: 4}).map((_, i) => <StatCardSkeleton key={i} />) : (
          <>
            <StatCard label="Total Users" val={formatNumber(topStats?.totalUsers)} icon={Users} color="text-blue-500" bg="bg-blue-50" />
            <StatCard label="Active Users" val={formatNumber(topStats?.activeUsers)} icon={UserCheck} color="text-cyan-500" bg="bg-cyan-50" />
            <StatCard label="Suspended Users" val={formatNumber(topStats?.suspendedUsers)} icon={UserX} color="text-gray-400" bg="bg-gray-50" />
            <StatCard label="Premium Users" val={formatNumber(topStats?.premiumUsers)} icon={Crown} color="text-indigo-500" bg="bg-indigo-50" />
          </>
        )}
      </div>

      {/* --- Charts Grid --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        {isLoading ? <><ChartSkeleton/><ChartSkeleton/></> : (
          <>
            <ChartCard title={`Monthly User Growth (${selectedYear})`}>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={userGrowthData}>
                  <defs>
                    <linearGradient id="cBlue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00AAFF" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00AAFF" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11}} />
                  <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                  <Area type="monotone" dataKey="value" stroke="#00AAFF" strokeWidth={4} fill="url(#cBlue)" dot={false} activeDot={{ r: 6, fill: '#00AAFF' }} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title={`Premium Users Overview (${selectedYear})`}>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={premiumOverviewData}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11}} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none'}} />
                  <Bar dataKey="value" fill="#00AAFF" radius={[6, 6, 0, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </>
        )}
      </div>

      {/* <VideoUpload /> */}

      {/* --- Motivational Quotes Section --- */}
      <section className="mt-10 bg-[#EBF5FF] p-8 rounded-[40px] border border-blue-50 shadow-sm">
        <h2 className="text-xl font-black text-gray-800 mb-6 underline underline-offset-8 decoration-[#00AAFF] decoration-2 uppercase italic">Motivational quote</h2>
        <div className="flex gap-10 mb-8 border-b border-blue-100">
          {QUOTE_TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTabId(tab.id)} className={cn("pb-4 text-sm font-black transition-all border-b-2 uppercase", activeTabId === tab.id ? "text-[#00AAFF] border-[#00AAFF]" : "text-gray-400 border-transparent hover:text-gray-500")}>{tab.label}</button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5">
          {filteredQuotes.map((q) => (
            <div key={q.day} className="bg-white p-5 rounded-3xl border border-blue-50 hover:shadow-xl transition-all">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[#00AAFF] font-black text-xs">Day {q.day}</span>
                <div className="flex gap-2">
                  {q._id && (
                    <button onClick={() => handleDeleteQuote(q.day, q._id)} className="p-1.5 bg-red-50 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all">
                      <Trash2 size={14}/>
                    </button>
                  )}
                  <button onClick={() => setPreviewQuote(q)} className="p-1.5 bg-blue-50 text-[#00AAFF] rounded-lg hover:bg-[#00AAFF] hover:text-white transition-all">
                    <Eye size={14}/>
                  </button>
                </div>
              </div>
              <textarea 
                value={q.text} 
                onChange={(e) => setQuotes(prev => prev.map(item => item.day === q.day ? {...item, text: e.target.value} : item))} 
                className="w-full h-24 text-xs bg-[#F8FAFF] rounded-2xl p-4 border-none resize-none outline-none font-medium" 
                placeholder={`Write motivational quote for Day ${q.day}...`} 
              />
            </div>
          ))}
        </div>
        <div className="flex justify-center mt-10">
          <Button 
            onClick={handleSaveQuotes}
            disabled={isSavingQuotes}
            className="bg-[#00AAFF] px-16 h-14 rounded-2xl font-black shadow-xl shadow-blue-400/20 active:scale-95 transition-all flex items-center gap-2"
          >
            {isSavingQuotes ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            SAVE ALL CHANGES
          </Button>
        </div>
      </section>

      {/* --- Preview Modal --- */}
      {previewQuote && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setPreviewQuote(null)} />
          <div className="relative bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="bg-[#00AAFF] p-6 text-white flex justify-between items-center">
              <h3 className="text-xl font-black italic">Day {previewQuote.day} Motivation</h3>
              <button onClick={() => setPreviewQuote(null)} className="bg-white/20 p-2 rounded-full"><X size={20}/></button>
            </div>
            <div className="p-14 text-center">
              <p className="text-2xl text-gray-700 italic font-bold">"{previewQuote.text || "No quote written yet."}"</p>
            </div>
            <div className="p-6 bg-gray-50 flex justify-center border-t border-gray-100">
              <Button onClick={() => setPreviewQuote(null)} className="bg-[#00AAFF] px-10 h-12 rounded-xl font-black">CLOSE</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* --- Helpers --- */
const StatCard = ({ label, val, icon: Icon, color, bg }: any) => (
  <div className="bg-white p-7 rounded-[32px] border border-gray-100 flex items-center gap-6 shadow-sm hover:shadow-xl transition-all">
    <div className={cn(bg, "p-4 rounded-2xl shadow-inner")}><Icon className={color} size={28} /></div>
    <div>
      <p className="text-[10px] text-gray-400 font-black uppercase tracking-[2px] mb-1">{label}</p>
      <p className="text-3xl font-black text-gray-800 tracking-tighter">{val}</p>
    </div>
  </div>
);

const ChartCard = ({ title, children }: any) => (
  <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
    <div className="flex justify-between items-center mb-10">
      <h3 className="font-black text-gray-800 text-lg italic">{title}</h3>
      <button className="text-[10px] font-black text-[#00AAFF] border-2 border-blue-50 px-4 py-1.5 rounded-full uppercase">Details</button>
    </div>
    {children}
  </div>
);

const StatCardSkeleton = () => (
  <div className="bg-white p-7 rounded-[32px] border border-gray-100 flex items-center gap-6 shadow-sm animate-pulse">
    <div className="w-16 h-16 bg-gray-100 rounded-2xl" />
    <div className="space-y-2 flex-1"><div className="h-2 w-20 bg-gray-100 rounded" /><div className="h-6 w-16 bg-gray-100 rounded" /></div>
  </div>
);

const ChartSkeleton = () => (
  <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm animate-pulse">
    <div className="h-6 w-48 bg-gray-100 rounded mb-10" />
    <div className="h-[250px] w-full bg-gray-50 rounded-2xl" />
  </div>
);

export default OverviewPage;