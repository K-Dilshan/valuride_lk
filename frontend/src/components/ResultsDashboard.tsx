"use client";

import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { TrendingUp, TrendingDown, ShieldCheck } from "lucide-react";
import { DashboardData } from "@/app/page";

interface ResultsDashboardProps {
  data: DashboardData;
}

export function ResultsDashboard({ data }: ResultsDashboardProps) {
  // Generate prediction data path from current valuation to 6-month forecast
  const generatePredictionData = (start: number, end: number) => {
    const months = ["M1", "M2", "M3", "M4", "M5", "M6"];
    const step = (end - start) / 5;
    return months.map((month, index) => {
      // Add slight noise to make it look realistic
      const noise = (Math.random() - 0.5) * 0.02 * start;
      const val = index === 0 ? start : index === 5 ? end : start + (step * index) + noise;
      return {
        month,
        price: Math.round(val),
      };
    });
  };

  const chartData = data.action === "prediction" && data.forecast 
    ? generatePredictionData(data.valuation, data.forecast) 
    : [];

  const formattedValuation = new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    maximumFractionDigits: 0
  }).format(data.valuation);

  const isPredicting = data.action === "prediction";
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full max-w-5xl mx-auto space-y-6"
    >
      <div className={`flex flex-col ${isPredicting ? 'lg:flex-row' : 'max-w-md mx-auto'} gap-6`}>
        {/* Current Valuation Card */}
        <div className={`${isPredicting ? 'w-full lg:w-[42%]' : 'w-full'} glass-panel rounded-2xl p-6 sm:p-8 relative overflow-hidden flex flex-col justify-center min-h-[300px] shrink-0`}>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent" />
          
          <div className="mb-4">
            <h3 className="text-white/60 font-medium text-lg uppercase tracking-wider mb-2 flex items-center gap-2">
              <ShieldCheck className="text-primary" size={20} /> Current Valuation
            </h3>
            <p className="text-4xl lg:text-4xl xl:text-5xl font-bold text-white tracking-tighter break-words leading-none">
              {formattedValuation}
            </p>
          </div>
          
          <div className="mt-8 pt-6 border-t border-white/10">
            <p className="text-sm text-white/50 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Real-time AI estimation active
            </p>
          </div>

          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* 6-Month Prediction Card */}
        {isPredicting && data.forecast && (
          <div className="w-full lg:w-[58%] glass-panel rounded-2xl p-6 sm:p-8 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <div>
                <h3 className="text-white/60 font-medium text-lg uppercase tracking-wider mb-1 flex items-center gap-2">
                  {data.trend === "depreciation" ? <TrendingDown className="text-red-400" size={20} /> : <TrendingUp className="text-accent" size={20} />} 
                  6-Month Forecast
                </h3>
                <p className="text-white font-medium text-sm sm:text-base">Estimated Future Value: <span className="text-accent ml-1">Rs {data.forecast.toLocaleString()}</span></p>
              </div>
              {data.percentageChange && (
                <div className={`px-3 py-1.5 rounded-full text-sm font-bold whitespace-nowrap ${data.percentageChange < 0 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                  {data.percentageChange > 0 ? "+" : ""}{data.percentageChange}%
                </div>
              )}
            </div>

            <div className="h-[220px] sm:h-[250px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={data.trend === "depreciation" ? "#ef4444" : "#06b6d4"} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={data.trend === "depreciation" ? "#ef4444" : "#06b6d4"} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="month" 
                    stroke="rgba(255,255,255,0.3)" 
                    tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    domain={['dataMin - 500000', 'dataMax + 500000']}
                    stroke="rgba(255,255,255,0.3)" 
                    tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
                    tickFormatter={(value) => `Rs ${(value / 1000000).toFixed(1)}M`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(9, 9, 11, 0.9)', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)'
                    }}
                    itemStyle={{ color: data.trend === "depreciation" ? "#ef4444" : "#06b6d4" }}
                    formatter={(value: any) => [`Rs ${Number(value).toLocaleString()}`, 'Predicted Value']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="price" 
                    stroke={data.trend === "depreciation" ? "#ef4444" : "#06b6d4"} 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorPrice)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
