"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Settings, SlidersHorizontal, Car, Fuel, Zap, TrendingUp, Search, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import brandsModelsData from "@/data/brandsModels.json";

type BrandModelMap = {
    brand: string;
    models: string[];
};

const brandsModels: BrandModelMap[] = brandsModelsData as BrandModelMap[];

export interface ValuationData {
    brand: string;
    model: string;
    year: string;
    mileage: string;
    transmission: string;
    fuel: string;
    engine: string;
    condition: number;
}

export type ActionType = "valuation" | "prediction";

interface ValuationFormProps {
    onSubmit: (data: ValuationData, action: ActionType) => void;
    onClear?: () => void;
    isLoading?: boolean;
    loadingAction?: ActionType | null;
}

export function ValuationForm({ onSubmit, onClear, isLoading, loadingAction }: ValuationFormProps) {
    const [formData, setFormData] = useState<ValuationData>({
        brand: "",
        model: "",
        year: "",
        mileage: "",
        transmission: "Automatic",
        fuel: "Petrol",
        engine: "",
        condition: 5,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleActionSubmit = (action: ActionType) => {
        // Validate form programmatically before submitting since there are two buttons
        const form = document.getElementById("valuation-form") as HTMLFormElement;
        if (form.checkValidity()) {
            onSubmit(formData, action);
        } else {
            form.reportValidity();
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-panel rounded-2xl p-6 sm:p-10 w-full max-w-4xl mx-auto"
        >
            <div className="mb-8 text-center sm:text-left">
                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                    Vehicle Details
                </h2>
                <p className="text-white/60 mt-2">Enter your vehicle information to get an instant AI valuation or a 6-month price forecast.</p>
            </div>

            <form id="valuation-form" onSubmit={(e) => e.preventDefault()} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Brand & Model */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/80 flex items-center gap-2">
                            <Car size={16} className="text-primary" /> Brand
                        </label>
                        <div className="relative">
                            <select
                                name="brand"
                                required
                                value={formData.brand}
                                onChange={(e) => {
                                    setFormData((prev) => ({ 
                                        ...prev, 
                                        brand: e.target.value,
                                        model: "" // Reset model when brand changes
                                    }));
                                }}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-sans appearance-none"
                            >
                                <option value="" disabled className="bg-zinc-900 text-white">Select Brand</option>
                                {brandsModels.map((item) => (
                                    <option key={item.brand} value={item.brand} className="bg-zinc-900 text-white">
                                        {item.brand}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" size={16} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/80 flex items-center gap-2">
                            <Car size={16} className="text-primary" /> Model
                        </label>
                        <div className="relative">
                            <select
                                name="model"
                                required
                                value={formData.model}
                                onChange={handleChange}
                                disabled={!formData.brand}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-sans appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <option value="" disabled className="bg-zinc-900 text-white">
                                    {formData.brand ? "Select Model" : "Select Brand First"}
                                </option>
                                {formData.brand && brandsModels
                                    .find(b => b.brand === formData.brand)
                                    ?.models.map(model => (
                                        <option key={model} value={model} className="bg-zinc-900 text-white">
                                            {model}
                                        </option>
                                    ))
                                }
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" size={16} />
                        </div>
                    </div>

                    {/* Year & Mileage */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/80 flex items-center gap-2">
                            <Settings size={16} className="text-primary" /> Year of Manufacture
                        </label>
                        <div className="relative">
                            <select
                                name="year"
                                required
                                value={formData.year}
                                onChange={handleChange}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-sans appearance-none"
                            >
                                <option value="" disabled className="bg-zinc-900 text-white">Select Year</option>
                                {Array.from(
                                    { length: new Date().getFullYear() - 1951 + 1 }, 
                                    (_, i) => new Date().getFullYear() - i
                                ).map((year) => (
                                    <option key={year} value={year} className="bg-zinc-900 text-white">
                                        {year}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" size={16} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/80 flex items-center gap-2">
                            <Settings size={16} className="text-primary" /> Mileage (km)
                        </label>
                        <input
                            type="text"
                            name="mileage"
                            required
                            placeholder="e.g. 50,000"
                            value={formData.mileage}
                            onChange={(e) => {
                                const val = e.target.value.replace(/[^0-9]/g, "");
                                const formatted = val ? Number(val).toLocaleString("en-US") : "";
                                setFormData((prev) => ({ ...prev, mileage: formatted }));
                            }}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-sans"
                        />
                    </div>

                    {/* Transmission & Fuel */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/80 flex items-center gap-2">
                            <SlidersHorizontal size={16} className="text-accent" /> Transmission
                        </label>
                        <div className="grid grid-cols-2 bg-white/5 border border-white/10 p-1 rounded-xl">
                            {["Automatic", "Manual"].map((type) => (
                                <button
                                    type="button"
                                    key={type}
                                    onClick={() => setFormData((prev) => ({ ...prev, transmission: type }))}
                                    className={cn(
                                        "py-2 text-sm font-medium rounded-lg transition-all",
                                        formData.transmission === type
                                            ? "bg-accent text-white shadow-md"
                                            : "text-white/50 hover:text-white hover:bg-white/5"
                                    )}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/80 flex items-center gap-2">
                            <Fuel size={16} className="text-accent" /> Fuel Type
                        </label>
                        <div className="grid grid-cols-2 xl:grid-cols-4 gap-1 bg-white/5 border border-white/10 p-1 rounded-xl">
                            {["Petrol", "Diesel", "Hybrid", "Electric"].map((type) => (
                                <button
                                    type="button"
                                    key={type}
                                    onClick={() => setFormData((prev) => ({ ...prev, fuel: type }))}
                                    className={cn(
                                        "py-2 text-sm font-medium rounded-lg transition-all",
                                        formData.fuel === type
                                            ? "bg-accent text-white shadow-md"
                                            : "text-white/50 hover:text-white hover:bg-white/5"
                                    )}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Engine Capacity */}
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-medium text-white/80 flex items-center gap-2">
                            <Zap size={16} className="text-accent" /> Engine Capacity (cc)
                        </label>
                        <div className="relative w-full sm:w-1/2">
                            <input
                                type="number"
                                name="engine"
                                required
                                placeholder="e.g. 1500"
                                value={formData.engine}
                                onChange={handleChange}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-12 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all font-sans"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 font-medium">cc</span>
                        </div>
                    </div>
                </div>

                {/* Condition Scale */}
                <div className="pt-4 border-t border-white/10 space-y-4">
                    <div className="flex justify-between items-center">
                        <label className="text-sm font-medium text-white/80">Vehicle Condition Score</label>
                        <span
                            className={cn(
                                "px-3 py-1 rounded-full text-xs font-bold",
                                formData.condition >= 8 ? "bg-green-500/20 text-green-400" :
                                    formData.condition >= 5 ? "bg-yellow-500/20 text-yellow-400" :
                                        "bg-red-500/20 text-red-400"
                            )}
                        >
                            {formData.condition} / 10
                        </span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="10"
                        step="1"
                        value={formData.condition}
                        onChange={(e) => setFormData((prev) => ({ ...prev, condition: Number(e.target.value) }))}
                        className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-white/10 accent-primary"
                        style={{
                            background: `linear-gradient(to right, 
                rgba(239, 68, 68, 0.5) 0%, 
                rgba(234, 179, 8, 0.5) 50%, 
                rgba(34, 197, 94, 0.5) 100%)`
                        }}
                    />
                    <div className="flex justify-between text-xs text-white/40 px-1">
                        <span>Poor (0)</span>
                        <span>Average (5)</span>
                        <span>Excellent (10)</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                    <button
                        type="button"
                        onClick={() => handleActionSubmit("valuation")}
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-primary/80 to-primary text-white font-bold text-lg py-4 rounded-xl shadow-[0_0_20px_rgba(139,92,246,0.2)] hover:shadow-[0_0_30px_rgba(139,92,246,0.4)] transform hover:-translate-y-1 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isLoading && loadingAction === "valuation" ? (
                            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>Get Valuation <Search size={20} /></>
                        )}
                    </button>
                    
                    <button
                        type="button"
                        onClick={() => handleActionSubmit("prediction")}
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-accent/80 to-accent text-white font-bold text-lg py-4 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:shadow-[0_0_30px_rgba(6,182,212,0.4)] transform hover:-translate-y-1 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isLoading && loadingAction === "prediction" ? (
                            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>Get Prediction <TrendingUp size={20} /></>
                        )}
                    </button>
                </div>

                {/* Clear Form Button */}
                <div className="mt-4 flex justify-center">
                    <button
                        type="button"
                        onClick={() => {
                            setFormData({
                                brand: "", model: "", year: "", mileage: "", transmission: "Automatic", fuel: "Petrol", engine: "", condition: 5
                            });
                            if (onClear) onClear();
                        }}
                        className="text-white/40 hover:text-white/80 text-sm font-medium transition-colors cursor-pointer border-b border-white/20 hover:border-white/50 pb-0.5"
                    >
                        Clear form fields
                    </button>
                </div>
            </form>
        </motion.div>
    );
}

