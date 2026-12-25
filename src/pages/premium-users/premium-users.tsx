import { useState } from "react";
import { Search, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";

const PREMIUM_USERS = [
  { id: 1, name: "John Smith", email: "john@example.com", phone: "+880 1840560614", country: "USA", billingDate: "Jan 15, 2024", plan: "Annual", price: "$363.99" },
  { id: 2, name: "John Smith", email: "john@example.com", phone: "+880 1840560614", country: "USA", billingDate: "Jan 15, 2024", plan: "Weekly", price: "$6.99" },
  { id: 3, name: "John Smith", email: "john@example.com", phone: "+880 1840560614", country: "USA", billingDate: "Jan 15, 2024", plan: "Annual", price: "$363.99" },
  { id: 4, name: "John Smith", email: "john@example.com", phone: "+880 1840560614", country: "USA", billingDate: "Jan 15, 2024", plan: "Weekly", price: "$6.99" },
  { id: 5, name: "John Smith", email: "john@example.com", phone: "+880 1840560614", country: "USA", billingDate: "Jan 15, 2024", plan: "Annual", price: "$363.99" },
];

const PremiumUsersPage = () => {
  const [filter, setFilter] = useState("All Users");

  return (
    <div className="animate-in fade-in duration-500">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-2xl font-black text-gray-800">Syndicate Members</h1>
        <p className="text-sm text-gray-500 font-medium">Manage Syndicate Members and view payment details</p>
      </header>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-[20px] shadow-sm border border-gray-50 flex items-center justify-between mb-8">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by premium users" 
            className="w-full pl-12 pr-4 py-2.5 bg-[#F8FAFF] rounded-xl text-sm border-none focus:ring-1 focus:ring-blue-100 outline-none font-medium" 
          />
        </div>
        <div className="flex gap-2">
          {["All Users", "Annual", "Weekly"].map(t => (
            <button 
              key={t} 
              onClick={() => setFilter(t)} 
              className={cn(
                "px-7 py-2.5 rounded-xl text-sm font-bold transition-all",
                filter === t 
                  ? "bg-[#00AAFF] text-white shadow-lg shadow-blue-100" 
                  : "bg-white text-gray-500 border border-gray-50 hover:bg-gray-50"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Premium Users Table */}
      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[550px]">
        <Table>
          <TableHeader className="bg-[#EBF5FF] hover:bg-[#EBF5FF]">
            <TableRow className="hover:bg-transparent border-none">
              <TableHead className="w-20 px-8 font-bold text-gray-600">#</TableHead>
              <TableHead className="px-6 font-bold text-gray-600">User</TableHead>
              <TableHead className="px-6 font-bold text-gray-600">Phone Number</TableHead>
              <TableHead className="px-6 font-bold text-gray-600">Country</TableHead>
              <TableHead className="px-6 font-bold text-gray-600">Billing Date</TableHead>
              <TableHead className="px-6 font-bold text-gray-600">Plan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PREMIUM_USERS.map((user) => (
              <TableRow key={user.id} className="border-gray-50 hover:bg-gray-50/50 transition-colors">
                <TableCell className="px-8 py-5 font-bold text-gray-300">
                  {user.id}
                </TableCell>
                <TableCell className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 border border-gray-50 flex items-center justify-center overflow-hidden">
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`} alt="avatar" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800 leading-none mb-1">{user.name}</p>
                      <p className="text-[10px] text-gray-400 font-medium">{user.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-5 text-sm font-medium text-gray-600">
                  {user.phone}
                </TableCell>
                <TableCell className="px-6 py-5 text-sm font-medium text-gray-600">
                  {user.country}
                </TableCell>
                <TableCell className="px-6 py-5 text-sm font-medium text-gray-600">
                  {user.billingDate}
                </TableCell>
                <TableCell className="px-6 py-5">
                  <div>
                    <p className="text-sm font-bold text-gray-800 leading-tight">{user.plan}</p>
                    <p className="text-[11px] text-gray-400 font-bold">{user.price}</p>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Pagination placeholder to match UI consistency */}
        <div className="mt-auto p-8 border-t border-gray-50 flex justify-center items-center gap-2">
           <span className="w-8 h-8 bg-[#00AAFF] text-white flex items-center justify-center rounded-full text-xs font-bold shadow-md shadow-blue-100">1</span>
           <span className="text-gray-400 text-xs font-bold px-3 cursor-pointer">2</span>
           <span className="text-gray-400 text-xs font-bold px-3 cursor-pointer">3</span>
           <span className="text-gray-200 tracking-[4px] px-2 font-black">.........</span>
           <span className="text-gray-400 text-xs font-bold px-3 cursor-pointer">100</span>
           <button className="flex items-center gap-1 text-xs font-bold text-gray-400 hover:text-[#00AAFF] transition-all ml-4">
             Next <ChevronRight size={14}/>
           </button>
        </div>
      </div>
    </div>
  );
};

export default PremiumUsersPage;