"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function HeroBanner() {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full mx-auto mb-12 relative overflow-hidden glass-panel rounded-3xl aspect-[4/1] min-h-[160px] flex flex-row items-center justify-between px-6 sm:px-16"
    >
      {/* Internal ambient glow */}
      <div className="absolute -left-20 -top-20 w-64 h-64 bg-primary/20 blur-[100px] pointer-events-none z-0" />
      <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-accent/20 blur-[100px] pointer-events-none z-0" />

      <div className="flex-1 z-10 relative py-4">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/20 to-accent/20 border border-white/10 px-4 py-1.5 rounded-full backdrop-blur-md mb-2 sm:mb-4 shadow-lg shadow-primary/10">
          <Sparkles className="text-accent" size={14} />
          <span className="text-xs sm:text-sm font-bold tracking-wide text-white">AI-Powered Valuations</span>
        </div>
        
        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-[1.1] tracking-tight mb-2">
          Unlock the true <br className="hidden sm:block" />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-purple-400 to-accent drop-shadow-lg">
            value of your ride.
          </span>
        </h2>
        
        <p className="text-white/70 text-xs sm:text-sm lg:text-base max-w-xl font-medium leading-relaxed hidden md:block line-clamp-2">
          Leverage our advanced machine learning engine to instantly discover accurate market valuations and predictive forecasting.
        </p>
      </div>

      <div className="w-1/3 h-full relative flex items-center justify-end z-10 shrink-0">
        {/* Glow effect tightly hugging the logo */}
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/40 to-accent/40 rounded-full blur-[50px] scale-[1.5] z-0" />
        
        {/* Dynamic Image Bounder */}
        <div className="relative w-full h-[80%] max-w-[200px] sm:max-w-[280px] z-20">
          <Image 
            src="/logo.png" 
            alt="ValuRide Hero Logo" 
            fill
            priority
            className="object-contain drop-shadow-[0_0_30px_rgba(139,92,246,0.6)] hover:scale-105 transition-transform duration-500" 
          />
        </div>
      </div>
    </motion.div>
  );
}
