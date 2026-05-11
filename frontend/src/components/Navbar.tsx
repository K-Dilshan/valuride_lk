"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, LogOut, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  
  const { token, user, logout, openAuthModal } = useAuth();

  const handlePostAdClick = (e: React.MouseEvent) => {
    if (!token) {
      e.preventDefault();
      openAuthModal("login");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full flex flex-col justify-between relative z-50 bg-black/20 border-b border-white/5 px-6 sm:px-12 py-4 backdrop-blur-sm transition-all shadow-[0_4px_30px_rgba(0,0,0,0.1)]"
    >
      <div className="flex justify-between items-center w-full">
        <Link href="/" className="flex items-center">
          <h1 className="text-xl sm:text-2xl font-black tracking-tighter text-white">
            ValuRide<span className="text-accent">LK</span>
          </h1>
        </Link>
        
        {/* Mobile Menu Toggle */}
        <button 
          className="sm:hidden text-white p-2"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Desktop Nav */}
        <div className="hidden sm:flex items-center gap-6">
          <Link href="/" className={`text-sm font-bold transition-colors ${pathname === "/" ? "text-accent" : "text-white/80 hover:text-white"}`}>
            Valuation
          </Link>
          <Link href="/listings" className={`text-sm font-bold transition-colors ${pathname === "/listings" ? "text-accent" : "text-white/80 hover:text-white"}`}>
            Vehicle listings
          </Link>
          
          <div className="flex items-center gap-3 ml-2 border-l border-white/10 pl-5">
            <Link 
              href="/post-ad" 
              onClick={handlePostAdClick}
              className={`px-5 py-2.5 rounded-xl text-white text-sm font-bold transition-all transform hover:-translate-y-0.5 ${pathname === "/post-ad" ? "bg-gradient-to-r from-primary to-accent shadow-[0_0_20px_rgba(139,92,246,0.7)]" : "bg-white/10 hover:bg-white/20 shadow-md"}`}
            >
              Post a Free Ad
            </Link>

            {token ? (
              <div className="flex items-center gap-3 ml-2">
                <Link href="/profile" className="flex items-center gap-2 text-white/80 hover:text-white text-sm font-medium bg-black/30 hover:bg-black/50 px-3 py-2 rounded-lg border border-white/5 hover:border-white/20 transition-all cursor-pointer">
                  <UserIcon size={16} className="text-accent" />
                  <span>{user?.email?.split('@')[0] || "User"}</span>
                </Link>
                <button 
                  onClick={logout}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-red-500/20 hover:text-red-400 text-white/80 transition-all border border-transparent hover:border-red-500/30"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 ml-2">
                <button 
                  onClick={() => openAuthModal("login")}
                  className="px-4 py-2 text-sm font-bold bg-white text-black rounded-xl hover:bg-white/90 transition-colors shadow-md transform hover:-translate-y-0.5"
                >
                  Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="sm:hidden overflow-hidden flex flex-col gap-4 mt-6 border-t border-white/10 pt-4"
          >
            <Link onClick={() => setIsMobileMenuOpen(false)} href="/" className={`text-left text-sm font-bold py-2 ${pathname === "/" ? "text-accent" : "text-white/80 hover:text-white"}`}>
              Valuation
            </Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} href="/listings" className={`text-left text-sm font-bold py-2 ${pathname === "/listings" ? "text-accent" : "text-white/80 hover:text-white"}`}>
              Vehicle listings
            </Link>
            <Link 
              onClick={(e) => {
                if (!token) {
                  e.preventDefault();
                  setIsMobileMenuOpen(false);
                  openAuthModal("login");
                } else {
                  setIsMobileMenuOpen(false);
                }
              }} 
              href="/post-ad" 
              className={`mt-2 text-center w-full px-5 py-3 rounded-xl text-white text-sm font-bold transition-all ${pathname === "/post-ad" ? "bg-gradient-to-r from-primary to-accent shadow-[0_0_20px_rgba(139,92,246,0.7)]" : "bg-white/10"}`}
            >
              Post a Free Ad
            </Link>

            <div className="border-t border-white/10 mt-2 pt-4 flex flex-col gap-3">
              {token ? (
                <>
                  <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-2 text-white/80 hover:text-white text-sm font-medium px-2 py-2 hover:bg-white/5 rounded-lg transition-colors cursor-pointer">
                    <UserIcon size={16} className="text-accent" />
                    <span>{user?.email || "User"}</span>
                  </Link>
                  <button 
                    onClick={() => { logout(); setIsMobileMenuOpen(false); }}
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-red-500/10 text-red-400 font-bold border border-red-500/20"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => { setIsMobileMenuOpen(false); openAuthModal("login"); }}
                    className="w-full py-3 rounded-xl bg-white text-black font-bold shadow-md hover:bg-white/90 transition-colors"
                  >
                    Sign In
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
