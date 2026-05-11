"use client";

import { useState, useEffect, useMemo } from "react";
import { Loader2, Search, X, MapPin, Calendar, Fuel, Gauge, Check, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface Ad {
  id: string;
  user_id: string;
  title: string;
  description: string;
  price: number;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  transmission: string;
  fuel_type: string;
  engine_capacity: string;
  contact_number: string;
  images: string[];
  district: string;
  city: string;
  created_at: string;
}

export function ListingsDashboard() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterYear, setFilterYear] = useState("");

  // Modal State
  const [selectedAd, setSelectedAd] = useState<Ad | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  
  // Format currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0 }).format(val);
  };

  useEffect(() => {
    const fetchAds = async () => {
      try {
        // Fetch ALL ads publicly
        const res = await fetch("https://valuation-model.onrender.com/api/ads/");
        if (!res.ok) throw new Error("Failed to load listings");
        const data = await res.json();
        
        // The API returns in desc order natively based on crud.py order_by!
        setAds(data);
      } catch (err: any) {
        setError(err.message || "Something went wrong fetching ads.");
      } finally {
        setLoading(false);
      }
    };

    fetchAds();
  }, []);

  // Filter Logic natively matching brand, model, and year
  const filteredAds = useMemo(() => {
    return ads.filter(ad => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = 
        ad.brand.toLowerCase().includes(searchLower) || 
        ad.model.toLowerCase().includes(searchLower) ||
        ad.title.toLowerCase().includes(searchLower);
        
      const matchesYear = filterYear ? ad.year.toString() === filterYear : true;

      return matchesSearch && matchesYear;
    });
  }, [ads, searchQuery, filterYear]);


  // Body overflow locking removed to allow background scrolling


  return (
    <div className="w-full relative z-10 glass-panel p-6 sm:p-12 rounded-3xl mt-8">
      
      {/* Header and Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-6 border-b border-white/10">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Marketplace</h2>
          <p className="text-white/60">Find the perfect vehicle or browse recent listings.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          {/* Search Brand/Model */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-3 text-white/40" size={18} />
            <input 
              type="text" 
              placeholder="Search brand or model..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-white/40 focus:border-primary transition-colors focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Filter Year */}
          <div className="relative w-full sm:w-40">
            <Calendar className="absolute left-3 top-3 text-white/40" size={18} />
            <input 
              type="number" 
              placeholder="Filter Year" 
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-white/40 focus:border-primary transition-colors focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center text-primary">
          <Loader2 className="animate-spin mb-4" size={48} />
          <p className="text-white/70 font-medium tracking-wide">Loading latest vehicles...</p>
        </div>
      ) : error ? (
        <div className="py-16 text-center text-red-400 bg-red-500/10 rounded-2xl border border-red-500/20">
          <Info className="mx-auto mb-2" size={32} />
          <p>{error}</p>
        </div>
      ) : filteredAds.length === 0 ? (
        <div className="py-16 text-center text-white/40">
          <p className="text-xl">No vehicles found matching your criteria.</p>
          <button onClick={() => { setSearchQuery(""); setFilterYear(""); }} className="mt-4 text-primary hover:text-white transition-colors underline">Clear filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAds.map((ad) => (
            <motion.div 
              key={ad.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden hover:border-primary/50 transition-colors cursor-pointer group flex flex-col h-full shadow-[0_4px_20px_rgba(0,0,0,0.5)]"
              onClick={() => { setSelectedAd(ad); setActiveImageIndex(0); }}
            >
              <div className="relative h-48 w-full overflow-hidden bg-zinc-900">
                {ad.images && ad.images.length > 0 ? (
                  <img src={ad.images[0]} alt={ad.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="flex items-center justify-center w-full h-full text-white/20">No Image</div>
                )}
                {/* Price Badge */}
                <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md px-3 py-1 rounded-lg border border-white/10 text-white font-bold text-sm tracking-wide shadow-lg">
                  {formatCurrency(ad.price)}
                </div>
              </div>

              <div className="p-5 flex flex-col flex-1">
                <h3 className="text-lg font-bold text-white mb-1 line-clamp-1 group-hover:text-primary transition-colors">{ad.title}</h3>
                <p className="text-white/50 text-sm mb-4 line-clamp-1">{ad.brand} {ad.model} • {ad.year}</p>
                
                <div className="mt-auto grid grid-cols-2 gap-y-2 gap-x-4 text-xs text-white/60">
                  <span className="flex items-center gap-1.5"><Gauge size={14} className="text-primary" /> {ad.mileage.toLocaleString()} km</span>
                  <span className="flex items-center gap-1.5"><Fuel size={14} className="text-primary" /> {ad.fuel_type}</span>
                  <span className="flex items-center gap-1.5 col-span-2 mt-1"><MapPin size={14} className="text-primary/70" /> {ad.city}, {ad.district}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* AD DETAILS MODAL */}
      <AnimatePresence>
        {selectedAd && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
            onClick={() => setSelectedAd(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-zinc-900 border border-white/20 shadow-2xl rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col relative"
            >
              {/* Close Button Header */}
              <div className="absolute top-4 right-4 z-10 flex gap-2">
                <button 
                  onClick={() => setSelectedAd(null)}
                  className="bg-black/50 hover:bg-red-500/80 backdrop-blur-md text-white p-2 rounded-full transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex flex-col md:flex-row overflow-y-auto custom-scrollbar">
                
                {/* Left Side: Images */}
                <div className="w-full md:w-1/2 p-4 sm:p-6 pb-0 md:pb-6 flex flex-col gap-4">
                  <div className="w-full aspect-video md:aspect-square bg-black rounded-2xl overflow-hidden border border-white/5 relative shadow-inner">
                    {selectedAd.images && selectedAd.images.length > 0 ? (
                       <img src={selectedAd.images[activeImageIndex] || selectedAd.images[0]} className="w-full h-full object-cover" alt={selectedAd.title} />
                    ) : (
                       <div className="w-full h-full flex items-center justify-center text-white/20">No Images Available</div>
                    )}
                  </div>
                  
                  {selectedAd.images && selectedAd.images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                      {selectedAd.images.map((img, i) => (
                        <div 
                          key={i} 
                          onClick={() => setActiveImageIndex(i)}
                          className={`shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border ${activeImageIndex === i ? 'border-primary ring-2 ring-primary/50' : 'border-white/10 opacity-60'} bg-black hover:opacity-100 transition-all cursor-pointer`}
                        >
                          <img src={img} className="w-full h-full object-cover" alt="thumbnail" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Side: Details */}
                <div className="w-full md:w-1/2 p-4 sm:p-6 lg:p-8 flex flex-col">
                  
                  <div className="mb-6">
                    <span className="inline-block px-3 py-1 bg-primary/20 text-primary text-xs font-bold uppercase tracking-wider rounded-full mb-3">For Sale</span>
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight mb-2">{selectedAd.title}</h2>
                    <p className="text-3xl text-accent font-black tracking-tight">{formatCurrency(selectedAd.price)}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-black/30 p-4 rounded-2xl border border-white/5">
                      <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-1">Make & Model</p>
                      <p className="text-white font-bold text-lg">{selectedAd.brand} {selectedAd.model}</p>
                    </div>
                    <div className="bg-black/30 p-4 rounded-2xl border border-white/5">
                      <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-1">Year</p>
                      <p className="text-white font-bold text-lg">{selectedAd.year}</p>
                    </div>
                    <div className="bg-black/30 p-4 rounded-2xl border border-white/5">
                      <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-1">Mileage</p>
                      <p className="text-white font-bold text-lg">{selectedAd.mileage.toLocaleString()} km</p>
                    </div>
                    <div className="bg-black/30 p-4 rounded-2xl border border-white/5">
                      <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-1">Transmission</p>
                      <p className="text-white font-bold text-lg">{selectedAd.transmission}</p>
                    </div>
                    <div className="bg-black/30 p-4 rounded-2xl border border-white/5">
                      <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-1">Engine</p>
                      <p className="text-white font-bold text-lg">{selectedAd.engine_capacity}</p>
                    </div>
                    <div className="bg-black/30 p-4 rounded-2xl border border-white/5">
                      <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-1">Location</p>
                      <p className="text-white font-bold text-lg">{selectedAd.city}, {selectedAd.district}</p>
                    </div>
                  </div>
                  
                  {/* Contact Seller Banner */}
                  <div className="mb-8 p-4 sm:p-5 rounded-2xl border border-primary/30 bg-primary/10 flex items-center justify-between">
                    <div>
                      <p className="text-primary font-bold uppercase tracking-wider text-xs mb-1">Contact Seller</p>
                      <p className="text-white text-xl sm:text-2xl font-black">{selectedAd.contact_number}</p>
                    </div>
                    <a 
                      href={`tel:${selectedAd.contact_number}`}
                      className="px-6 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/30 hover:bg-primary/90 transition-colors"
                    >
                      Call Now
                    </a>
                  </div>

                  <div className="flex-1 min-h-[150px]">
                    <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2 border-b border-white/10 pb-2">Description</h3>
                    <p className="text-white/70 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                      {selectedAd.description}
                    </p>
                  </div>
                  
                  <div className="mt-8 pt-4 border-t border-white/10">
                    <p className="text-white/30 text-xs text-center">Listed on {new Date(selectedAd.created_at).toLocaleDateString()}</p>
                  </div>
                </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
