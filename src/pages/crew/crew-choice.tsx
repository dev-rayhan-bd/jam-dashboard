import { useState, type FormEvent } from "react";
import { 
  ChevronDown, 
  Plus, 
  Save,
  Trash2,
  Gift,
  ShoppingBag,
  MapPin,
  Clock2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  useCreatePollMutation,
  useGetActivePollsQuery,
  useGetPastPollsQuery,
} from "@/redux/features/crewChoice/crewChoiceApi";


type ViewMode = "create" | "active" | "past";
type CategoryKey = "giveaway" | "product_drop" | "meetup_location";
type IconStyleKey = "flame" | "drop";

type CrewOption = {
  label: string;
  percentage?: number;
};

type Poll = {
  _id: string;
  title: string;
  description?: string;
  category?: CategoryKey;
  iconStyle?: IconStyleKey;
  endDate?: string;
  timeLabel?: string;
  totalVotes?: number;
  options?: CrewOption[];
};

const categoryMeta: Record<CategoryKey, { label: string; icon: typeof Gift }> = {
  giveaway: { label: "Giveaway", icon: Gift },
  product_drop: { label: "Product Drop", icon: ShoppingBag },
  meetup_location: { label: "Meetup Location", icon: MapPin },
};

const todayDate = new Date().toISOString().split("T")[0];

const CrewChoice = () => {
  const [viewMode, setViewMode] = useState<ViewMode>("create");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<CategoryKey>("giveaway");
  const [iconStyle, setIconStyle] = useState<IconStyleKey>("flame");
  const [endDate, setEndDate] = useState(todayDate);
  const [options, setOptions] = useState<Array<{ label: string }>>([
    { label: "" },
    { label: "" },
  ]);
  const {
    data: activeData,
    isFetching: isLoadingActive,
    isError: isErrorActive,
  } = useGetActivePollsQuery(undefined, { skip: viewMode !== "active" });
  const [pastPage, setPastPage] = useState(1);
  const {
    data: pastData,
    isFetching: isLoadingPast,
    isError: isErrorPast,
  } = useGetPastPollsQuery({ page: pastPage, limit: 5 }, { skip: viewMode !== "past" });
  const [createPoll, { isLoading: isCreating }] = useCreatePollMutation();

  const activePolls: Poll[] = activeData?.data ?? [];
  const pastPolls: Poll[] = pastData?.data?.result ?? [];
  const totalPage = Math.max(1, pastData?.data?.meta?.totalPage ?? 1);

  const addCategoryField = () => {
    setOptions([...options, { label: "" }]);
  };

  const removeField = (index: number) => {
    setOptions(options.filter((_, idx) => idx !== index));
  };

  const updateOptionLabel = (index: number, value: string) => {
    setOptions((prev) => prev.map((option, idx) => idx === index ? { label: value } : option));
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("giveaway");
    setIconStyle("flame");
    setEndDate(todayDate);
    setOptions([{ label: "" }, { label: "" }]);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const filledOptions = options.map((option) => ({ label: option.label.trim() })).filter((option) => option.label);
    if (filledOptions.length < 2) {
      toast.error("Please provide at least two option labels.");
      return;
    }

    if (!title.trim()) {
      toast.error("Title is required.");
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      iconStyle,
      endDate: new Date(endDate).toISOString(),
      options: filledOptions,
    };

    await toast.promise(createPoll(payload).unwrap(), {
      loading: "Saving crew choice...",
      success: "Crew choice poll created successfully!",
      error: "Could not create crew choice poll.",
    });

    resetForm();
  };

  const renderOptionsProgress = (poll: Poll, highlightWinner = false) => {
    const options = poll.options ?? [];
    const winningPercentage = Math.max(...options.map((option) => option.percentage ?? 0), 0);

    return options.map((option, index) => {
      const percentage =  Number(option.percentage ?? 0);
      
      const isWinner = highlightWinner && percentage === winningPercentage;
      return (
        <div key={`${poll._id}-${index}`} className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-600">
            <span>{option.label || `Option ${index + 1}`}</span>
            <span>{percentage.toFixed(0)}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
              className={`h-full rounded-full ${isWinner ? "bg-[#00AAFF]" : "bg-blue-400"}`}
              style={{ width: `${Math.min(Math.max(percentage, 0), 100)}%` }}
            />
          </div>
        </div>
      );
    });
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-200">
      <header className="mb-8">
        <h1 className="text-[26px] font-extrabold text-gray-900 tracking-tight">Crew Choice</h1>
        <p className="text-[14px] text-gray-500 font-medium">
          Create new polls, monitor active voting, and review past results all in one place.
        </p>
      </header>

      <div className="mb-8 flex flex-wrap gap-3 border-b border-slate-200 pb-4">
        {[
          { id: "create", label: "Create New Poll" },
          { id: "active", label: "Active Polls" },
          { id: "past", label: "Past Polls" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setViewMode(tab.id as ViewMode)}
            className={`text-sm font-semibold transition-colors ${viewMode === tab.id ? "text-[#00AAFF] border-b-2 border-[#00AAFF] pb-3" : "text-gray-500 hover:text-[#00AAFF] pb-3"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {viewMode === "create" ? (
        <form className="space-y-6" onSubmit={handleSubmit}>
        
        {/* Title Input */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 ml-1">Title</label>
          <input 
            type="text" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter title here..."
            className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-medium text-gray-700 transition-all placeholder:text-gray-300 shadow-sm hover:border-gray-300"
          />
        </div>

        {/* Description Textarea */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 ml-1">Description</label>
          <textarea 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter a description for this week's offer..."
            className="w-full h-32 p-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-medium text-gray-700 transition-all resize-none placeholder:text-gray-300 leading-relaxed shadow-sm hover:border-gray-300"
          />
        </div>

        {/* Categories Section */}
        <div className="space-y-4 pt-2">
          <label className="text-sm font-bold text-gray-700 ml-1 block">Categories</label>
          
          {/* Main Category */}
          <div className="grid grid-cols-1 gap-4">
            <div className="relative group">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as "giveaway" | "product_drop" | "meetup_location")}
                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl appearance-none outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-semibold text-gray-600 cursor-pointer shadow-sm hover:border-gray-300 transition-all"
              >
                <option value="giveaway">Giveaway</option>
                <option value="product_drop">Product Drop</option>
                <option value="meetup_location">Meetup Location</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-[#00AAFF] transition-colors" size={18} />
            </div>

            <div className="relative group">
              <select
                value={iconStyle}
                onChange={(e) => setIconStyle(e.target.value as "flame" | "drop")}
                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl appearance-none outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-semibold text-gray-600 cursor-pointer shadow-sm hover:border-gray-300 transition-all"
              >
                <option value="flame">Flame</option>
                <option value="drop">Drop</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-[#00AAFF] transition-colors" size={18} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {options.map((option, index) => (
              <div key={index} className="group relative flex items-center gap-2 animate-in zoom-in-95 duration-200">
                <div className="relative flex-1">
                  <span className="absolute -left-6 top-1/2 -translate-y-1/2 text-[11px] font-bold text-blue-300">{index + 1}</span>
                  <input
                    type="text"
                    value={option.label}
                    onChange={(e) => updateOptionLabel(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-medium text-gray-600 shadow-sm hover:border-gray-300 transition-all"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeField(index)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-red-300 hover:text-red-500 transition-all"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Add More Button */}
        <div className="flex justify-center py-2">
          <button 
            type="button"
            onClick={addCategoryField}
            className="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-[#00AAFF] rounded-full text-xs font-bold transition-all active:scale-95 border border-blue-100"
          >
            <Plus size={16} strokeWidth={3} />
            Add More Category
          </button>
        </div>

        {/* End Date */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 ml-1">End Date</label>
          <input 
            type="date" 
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-400/10 focus:border-[#00AAFF] font-bold text-gray-600 transition-all shadow-sm cursor-pointer max-w-62.5"
          />
        </div>

        {/* Save Button */}
        <div className="pt-6">
          <Button
            type="submit"
            disabled={isCreating}
            className="bg-[#00AAFF] hover:bg-[#0099EE] gap-3 h-12 px-10 rounded-xl text-white font-black border-none shadow-lg shadow-blue-400/20 transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={20} />
            Save Crew Choice
          </Button>
        </div>

      </form>
      ) : null}

      {viewMode === "active" && (
        <div className="space-y-6">
          {isLoadingActive ? (
            <div className="rounded-[32px] border border-gray-200 bg-white p-8 text-center text-gray-500">Loading active polls...</div>
          ) : isErrorActive ? (
            <div className="rounded-[32px] border border-red-200 bg-red-50 p-8 text-center text-red-700">Unable to load active polls.</div>
          ) : activePolls.length === 0 ? (
            <div className="rounded-[32px] border border-gray-200 bg-white p-8 text-center text-gray-500">No active polls found.</div>
          ) : (
            <div className="grid gap-6">
              {activePolls.map((poll) => {
                const meta = categoryMeta[poll.category ?? "giveaway"];
                const Icon = meta.icon;
                return (
                  <div key={poll._id} className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#00AAFF] uppercase tracking-wide">
                          <Icon size={16} />
                          {meta.label}
                        </div>
                        <h2 className="mt-3 text-xl font-bold text-slate-900">{poll.title}</h2>
                      </div>
                      <div className="space-y-2 text-right">
                        <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                          <Clock2 size={16} />
                          {poll.timeLabel ?? (poll.endDate ? `Ends ${new Date(poll.endDate).toLocaleDateString()}` : "Live")}
                        </div>
                        <p className="text-sm text-slate-500">{poll.totalVotes ?? 0} total votes</p>
                      </div>
                    </div>

                    <div className="mt-6 space-y-4">
                      {renderOptionsProgress(poll, false)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {viewMode === "past" && (
        <div className="space-y-6">
          {isLoadingPast ? (
            <div className="rounded-[32px] border border-gray-200 bg-white p-8 text-center text-gray-500">Loading past polls...</div>
          ) : isErrorPast ? (
            <div className="rounded-[32px] border border-red-200 bg-red-50 p-8 text-center text-red-700">Unable to load past polls.</div>
          ) : pastPolls.length === 0 ? (
            <div className="rounded-[32px] border border-gray-200 bg-white p-8 text-center text-gray-500">No past polls found.</div>
          ) : (
            <div className="grid gap-6">
              {pastPolls.map((poll) => {
                const meta = categoryMeta[poll.category ?? "giveaway"];
                const Icon = meta.icon;
                return (
                  <div key={poll._id} className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#00AAFF] uppercase tracking-wide">
                          <Icon size={16} />
                          {meta.label}
                        </div>
                        <h2 className="mt-3 text-xl font-bold text-slate-900">{poll.title}</h2>
                      </div>
                      <div className="space-y-2 text-right">
                        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
                          Ended
                        </div>
                        <p className="text-sm text-slate-500">{poll.totalVotes ?? 0} total votes</p>
                      </div>
                    </div>

                    <div className="mt-6 space-y-4">
                      {renderOptionsProgress(poll, true)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {pastPolls.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              <button
                type="button"
                onClick={() => setPastPage((current) => Math.max(1, current - 1))}
                disabled={pastPage === 1}
                className={`h-10 w-10 rounded-full text-sm font-semibold transition ${pastPage === 1 ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                Prev
              </button>
              {Array.from({ length: totalPage }, (_, index) => {
                const pageNumber = index + 1;
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setPastPage(pageNumber)}
                    className={`h-10 w-10 rounded-full text-sm font-semibold transition ${pastPage === pageNumber ? "bg-[#00AAFF] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                  >
                    {pageNumber}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setPastPage((current) => Math.min(totalPage, current + 1))}
                disabled={pastPage === totalPage}
                className={`h-10 w-10 rounded-full text-sm font-semibold transition ${pastPage === totalPage ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CrewChoice;