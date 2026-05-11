"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ValuationForm, ValuationData, ActionType } from "@/components/ValuationForm";
import { ResultsDashboard } from "@/components/ResultsDashboard";
import Image from "next/image";

export interface DashboardData {
  valuation: number;
  forecast?: number;
  change?: number;
  percentageChange?: number;
  trend?: string;
  action: ActionType;
}

export default function Home() {
  const [valuationData, setValuationData] = useState<ValuationData | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [loadingAction, setLoadingAction] = useState<ActionType | null>(null);

  const handleValuationSubmit = async (data: ValuationData, action: ActionType) => {
    setIsSearching(true);
    setLoadingAction(action);
    
    try {
      const payload = {
        brand: data.brand,
        model: data.model,
        year: parseInt(data.year) || 2010,
        mileage_km: parseInt(data.mileage.replace(/,/g, "")) || 50000,
        transmission: data.transmission,
        fuel_type: data.fuel,
        engine_capacity: parseInt(data.engine) || 1500,
        condition_score: data.condition
      };

      const response = await fetch(`https://valuation-model.onrender.com/${action}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Failed to fetch valuation from AI model');
      }

      const result = await response.json();

      setDashboardData({
        valuation: result.valuation_lkr,
        forecast: result.forecast_lkr,
        change: result.change,
        percentageChange: result.percentage_change,
        trend: result.trend,
        action
      });
      setValuationData(data);
      
      // Auto-scroll to dashboard seamlessly after render
      setTimeout(() => {
        document.getElementById("results-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);

    } catch (error) {
      console.error(error);
      alert("There was an error connecting to the API. Please try again later.");
    } finally {
      setIsSearching(false);
      setLoadingAction(null);
    }
  };

  const handleClear = () => {
    setValuationData(null);
    setDashboardData(null);
  };

  return (
    <main className="relative flex flex-col items-center py-4 px-2 sm:py-8 sm:px-6 lg:px-8 overflow-hidden min-h-[calc(100vh-80px)]">
      
      {/* Immersive Tech Background Image */}
      <Image 
        src="/bg.png"
        alt="Tech Automotive Background"
        fill
        priority
        className="fixed inset-0 object-cover -z-50 pointer-events-none brightness-[0.85] contrast-125 saturate-150"
      />

      {/* Typography Overlay */}
      <div className="w-full text-center mt-6 sm:mt-12 lg:mt-16 mb-8 sm:mb-16 px-4 z-10">
        <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-white leading-[1.2] tracking-wider uppercase drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]">
          Unlock Instant Value & <br className="hidden sm:block" />
          Future Price Trends
        </h2>
        <p className="text-white/90 font-bold tracking-[0.2em] uppercase text-sm mt-5 drop-shadow-[0_2px_5px_rgba(0,0,0,0.8)]">
          Powered by ValuRideLK AI.
        </p>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-5xl mx-auto relative z-10 flex flex-col gap-10 pb-16">
        
        <ValuationForm 
          onSubmit={handleValuationSubmit} 
          onClear={handleClear} 
          isLoading={isSearching} 
          loadingAction={loadingAction} 
        />
        
        <AnimatePresence>
          {dashboardData && (
            <motion.div
              key="results"
              id="results-section"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
            >
              <ResultsDashboard data={dashboardData} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Footer */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-16 mb-8 text-center text-white/50 text-xs sm:text-sm font-medium relative z-10 drop-shadow-lg"
      >
        <p>&copy; {new Date().getFullYear()} ValuRide LK. Price prediction engine driven by Machine Learning.</p>
      </motion.div>
    </main>
  );
}
