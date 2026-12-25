import type { ChartData } from '@/types/dashboard';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar 
} from 'recharts';


export const DynamicAreaChart = ({ data }: { data: ChartData[] }) => (
  <div className="h-[280px] w-full">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="chartBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#00AAFF" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#00AAFF" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}} dy={10} />
        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}} />
        <Tooltip cursor={{ stroke: '#00AAFF', strokeWidth: 2 }} />
        <Area type="monotone" dataKey="value" stroke="#00AAFF" strokeWidth={3} fill="url(#chartBlue)" />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

export const DynamicBarChart = ({ data }: { data: ChartData[] }) => (
  <div className="h-[280px] w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}} dy={10} />
        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}} />
        <Tooltip cursor={{fill: 'transparent'}} />
        <Bar dataKey="value" fill="#00AAFF" radius={[4, 4, 0, 0]} barSize={12} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);