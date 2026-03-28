import React, { useState, useEffect, useMemo } from "react";
import { 
  QueryClient, 
  QueryClientProvider, 
  useQuery 
} from "@tanstack/react-query";
import { 
  LayoutGrid, 
  ListOrdered, 
  BarChart3, 
  Settings, 
  Download, 
  Wallet, 
  Radio, 
  Bell, 
  Clock, 
  Timer, 
  Zap, 
  TrendingUp, 
  CheckCircle2, 
  ArrowUpRight, 
  ArrowDownRight,
  ShieldCheck,
  PlusCircle,
  HelpCircle,
  FileText
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "./lib/utils";
import { Timeframe, MarketResponse, MarketData } from "./types";

const queryClient = new QueryClient();

// API Client
const fetchMarketData = async (timeframe: Timeframe): Promise<MarketResponse> => {
  const res = await fetch(`/api/market-data?timeframe=${timeframe}`);
  if (!res.ok) throw new Error("Failed to fetch data");
  return res.json();
};

// Components
const Sidebar = () => (
  <aside className="fixed left-0 top-0 h-full w-64 z-[60] bg-surface-container/90 backdrop-blur-xl border-r border-on-background/15 shadow-2xl hidden lg:flex flex-col p-6">
    <div className="pt-20 mb-8">
      <div className="text-lg font-bold text-primary font-headline mb-1">Control</div>
      <div className="text-[10px] text-on-surface-variant uppercase tracking-widest font-bold">Google Sheets: Connected</div>
    </div>
    
    <nav className="flex-grow space-y-1">
      {[
        { icon: LayoutGrid, label: "Terminal", active: true },
        { icon: ListOrdered, label: "Order Book" },
        { icon: BarChart3, label: "Analytics" },
        { icon: Settings, label: "Settings" },
      ].map((item) => (
        <div 
          key={item.label}
          className={cn(
            "flex items-center space-x-3 px-4 py-3 rounded-lg font-headline font-medium text-sm transition-all duration-300 cursor-pointer hover:translate-x-1",
            item.active 
              ? "bg-primary/10 text-primary border-l-4 border-primary" 
              : "text-on-surface-variant hover:text-on-background hover:bg-surface-container-highest"
          )}
        >
          <item.icon size={18} />
          <span>{item.label}</span>
        </div>
      ))}
    </nav>

    <div className="pt-6 border-t border-on-background/10 space-y-4">
      <button className="w-full bg-gradient-to-r from-primary to-primary-container text-on-surface font-bold py-3 rounded-xl shadow-lg active:scale-[0.98] transition-all neon-glow-primary">
        Sync Data
      </button>
      <div className="space-y-1">
        <div className="flex items-center space-x-3 px-4 py-2 text-on-surface-variant hover:text-on-background text-xs transition-colors cursor-pointer">
          <FileText size={14} />
          <span>Documentation</span>
        </div>
        <div className="flex items-center space-x-3 px-4 py-2 text-on-surface-variant hover:text-on-background text-xs transition-colors cursor-pointer">
          <HelpCircle size={14} />
          <span>Support</span>
        </div>
      </div>
    </div>
  </aside>
);

const TopNav = ({ timeframe, setTimeframe }: { timeframe: Timeframe, setTimeframe: (tf: Timeframe) => void }) => (
  <nav className="fixed top-0 w-full z-50 bg-background/40 backdrop-blur-[20px] border-b border-on-background/15 shadow-lg flex justify-between items-center px-8 h-20">
    <div className="text-2xl font-black tracking-tighter text-primary font-headline">Obsidian Pulse</div>
    
    <div className="hidden md:flex items-center space-x-8 font-headline tracking-tight font-bold">
      {(["2h", "30m", "3m"] as Timeframe[]).map((tf) => (
        <button
          key={tf}
          onClick={() => setTimeframe(tf)}
          className={cn(
            "pb-1 transition-all duration-200",
            timeframe === tf ? "text-primary border-b-2 border-primary" : "text-on-surface-variant hover:text-on-background"
          )}
        >
          {tf}
        </button>
      ))}
    </div>

    <div className="flex items-center space-x-6">
      <div className="flex flex-col items-end mr-4">
        <span className="text-primary font-bold">$42,850.20</span>
        <span className="text-xs text-tertiary font-medium">Trend: Bullish</span>
      </div>
      <div className="flex space-x-4 text-on-surface-variant">
        <Wallet size={20} className="hover:text-primary cursor-pointer" />
        <Radio size={20} className="hover:text-primary cursor-pointer" />
        <Bell size={20} className="hover:text-primary cursor-pointer" />
      </div>
    </div>
  </nav>
);

const TimeframeCard = ({ 
  label, 
  title, 
  status, 
  icon: Icon, 
  color, 
  progress,
  active
}: { 
  label: string, 
  title: string, 
  status: string, 
  icon: any, 
  color: string, 
  progress: number,
  active?: boolean
}) => (
  <div className={cn(
    "bg-surface-container rounded-2xl p-6 border transition-all group cursor-pointer",
    active ? "border-primary/50 shadow-lg" : "border-outline-variant/10 hover:border-primary/30"
  )}>
    <div className="flex justify-between items-start mb-6">
      <span className={cn("px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider", color)}>
        {label}
      </span>
      <Icon className={cn("transition-transform group-hover:scale-110", color.replace("bg-", "text-").replace("/10", ""))} size={20} />
    </div>
    <div className="text-3xl font-black font-headline mb-1">{title}</div>
    <div className={cn("font-bold text-sm flex items-center mb-4", color.replace("bg-", "text-").replace("/10", ""))}>
      <TrendingUp size={14} className="mr-1" />
      {status}
    </div>
    <div className="w-full bg-surface-container-low h-1.5 rounded-full overflow-hidden">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        className={cn("h-full rounded-full", color.replace("/10", "").replace("text-", "bg-"))}
      />
    </div>
  </div>
);

const Dashboard = () => {
  const [timeframe, setTimeframe] = useState<Timeframe>("2h");
  
  const { data: marketData, isLoading } = useQuery({
    queryKey: ["marketData", timeframe],
    queryFn: () => fetchMarketData(timeframe),
    refetchInterval: timeframe === "3m" ? 15000 : timeframe === "30m" ? 60000 : 300000,
  });

  // Sentiment Score Calculation (4.1)
  const sentimentScore = useMemo(() => {
    // Mocking for now as we'd need all 3 timeframes fetched to compute convergence
    return 3; 
  }, [marketData]);

  const chartData = useMemo(() => {
    if (!marketData?.data) return [];
    return marketData.data.slice(-20).map((d, i) => ({
      name: i,
      value: parseFloat(d.Close || d.ClosePrice || "0"),
      exposure: Math.random() * 1000,
    }));
  }, [marketData]);

  return (
    <div className="min-h-screen bg-background text-on-background">
      <TopNav timeframe={timeframe} setTimeframe={setTimeframe} />
      <Sidebar />
      
      <main className="lg:ml-64 pt-28 px-8 pb-12">
        <header className="mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-4xl font-black font-headline tracking-tighter mb-2">Convergent Trend</h1>
              <p className="text-on-surface-variant max-w-xl">
                Real-time algorithmic alignment across multi-fractal timeframes. Current signal strength: 
                <span className="text-tertiary font-bold ml-1">Strong Buy</span>
              </p>
            </div>
            <div className="bg-surface-container border border-on-background/10 p-4 rounded-xl flex items-center space-x-6">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Accuracy Score</span>
                <span className="text-2xl font-black font-headline text-primary">94.2%</span>
              </div>
              <div className="w-12 h-12 rounded-full border-4 border-primary/20 flex items-center justify-center relative">
                <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin-slow"></div>
                <ShieldCheck className="text-primary" size={24} />
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
          <TimeframeCard 
            label="Macro" 
            title="2h Chart" 
            status="Dominant Bullish" 
            icon={Clock} 
            color="bg-primary/10 text-primary" 
            progress={85}
            active={timeframe === "2h"}
          />
          <TimeframeCard 
            label="Meso" 
            title="30m Chart" 
            status="Impulse Stage" 
            icon={Timer} 
            color="bg-secondary/10 text-secondary" 
            progress={62}
            active={timeframe === "30m"}
          />
          <TimeframeCard 
            label="Micro" 
            title="3m Chart" 
            status="Aligned Entry" 
            icon={Zap} 
            color="bg-tertiary/10 text-tertiary" 
            progress={94}
            active={timeframe === "3m"}
          />
          
          <div className="bg-surface-container-highest rounded-2xl p-6 border border-primary/20 flex flex-col items-center justify-center text-center relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/10 blur-3xl rounded-full"></div>
            <div className="relative z-10">
              <div className="relative w-24 h-24 mb-4 mx-auto">
                <svg className="w-full h-full transform -rotate-90">
                  <circle className="text-surface-container-low" cx="48" cy="48" fill="transparent" r="40" stroke="currentColor" strokeWidth="8" />
                  <circle className="text-primary" cx="48" cy="48" fill="transparent" r="40" stroke="currentColor" strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - 0.8)} strokeWidth="8" strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-black font-headline text-xl text-primary">80%</div>
              </div>
              <div className="text-xs uppercase font-bold tracking-widest text-on-surface-variant mb-1">Convergence Index</div>
              <div className="text-on-surface font-bold">Triple-Point Sync</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-9 bg-surface-container rounded-2xl p-8 border border-on-background/10">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h3 className="text-xl font-bold font-headline mb-1">Global PnL Performance</h3>
                <p className="text-xs text-on-surface-variant">Aggregate return across all TrendBot executions</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 bg-surface-container-low px-3 py-1.5 rounded-lg border border-on-background/10">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-xs font-medium">Profit</span>
                </div>
                <div className="flex items-center space-x-2 bg-surface-container-low px-3 py-1.5 rounded-lg border border-on-background/10">
                  <div className="w-2 h-2 rounded-full bg-secondary" />
                  <span className="text-xs font-medium">Exposure</span>
                </div>
              </div>
            </div>
            
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" hide />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#141f38", border: "none", borderRadius: "8px" }}
                    itemStyle={{ color: "#dee5ff" }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "#39b8fd" : "#39b8fd80"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-3 bg-surface-container rounded-2xl overflow-hidden border border-on-background/10 flex flex-col">
            <div className="p-6 flex-grow">
              <h3 className="font-headline font-bold mb-6">Execution Summary</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-tertiary/10 flex items-center justify-center text-tertiary">
                      <CheckCircle2 size={18} />
                    </div>
                    <span className="text-sm font-medium">Win Rate</span>
                  </div>
                  <span className="text-lg font-bold font-headline">78.4%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <ArrowUpRight size={18} />
                    </div>
                    <span className="text-sm font-medium">Avg. Profit</span>
                  </div>
                  <span className="text-lg font-bold font-headline text-tertiary">+$842.10</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-error/10 flex items-center justify-center text-error">
                      <ArrowDownRight size={18} />
                    </div>
                    <span className="text-sm font-medium">Drawdown</span>
                  </div>
                  <span className="text-lg font-bold font-headline text-error">-4.2%</span>
                </div>
              </div>
            </div>
            <button className="w-full py-4 text-xs font-bold uppercase tracking-widest text-primary hover:bg-primary/5 transition-colors border-t border-on-background/10">
              View Deep Audit
            </button>
          </div>

          <div className="col-span-12 bg-surface-container rounded-2xl p-6 border border-on-background/10">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-black font-headline tracking-tight">Ethereal Liquidity Flow</h3>
              <div className="flex space-x-2 items-center">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Live Network Stream</span>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Buy Wall Depth", value: "$14.2M", progress: 70, color: "bg-primary" },
                { label: "Volatility Index", value: "Low", progress: 12, color: "bg-tertiary" },
                { label: "Sell Pressure", value: "$3.8M", progress: 25, color: "bg-secondary" },
                { label: "Net Impulse", value: "+12.4%", progress: 88, color: "bg-tertiary" },
              ].map((stat) => (
                <div key={stat.label} className="p-4 rounded-xl bg-surface-container-low border border-primary/10">
                  <div className="text-[10px] text-on-surface-variant uppercase font-bold mb-2">{stat.label}</div>
                  <div className={cn("text-xl font-bold font-headline", stat.label === "Net Impulse" && "text-tertiary")}>{stat.value}</div>
                  <div className="mt-2 h-1 bg-on-background/5 rounded-full overflow-hidden">
                    <div className={cn("h-full", stat.color)} style={{ width: `${stat.progress}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <div className="fixed bottom-8 right-8 z-[100] group">
        <div className="absolute -inset-4 bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <button className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-primary to-primary-container text-on-surface shadow-2xl flex items-center justify-center active:scale-95 transition-all">
          <PlusCircle size={32} />
        </button>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Dashboard />
    </QueryClientProvider>
  );
}
