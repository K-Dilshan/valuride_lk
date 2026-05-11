"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { Loader2, ImagePlus, X, Tag, Car, MapPin, AlignLeft, Info, ChevronDown } from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import brandsModelsData from "@/data/brandsModels.json";
import { Ad } from "@/components/ListingsDashboard";

type BrandModelMap = {
    brand: string;
    models: string[];
};

const brandsModels: BrandModelMap[] = brandsModelsData as BrandModelMap[];

const sriLankaLocations: Record<string, string[]> = {
  "Ampara": ["Ampara", "Akkaraipattu", "Kalmunai", "Sainthamaruthu"],
  "Anuradhapura": ["Anuradhapura", "Kekirawa", "Medawachchiya", "Tambuttegama"],
  "Badulla": ["Badulla", "Bandarawela", "Haputale", "Mahiyanganaya", "Welimada"],
  "Batticaloa": ["Batticaloa", "Eravur", "Kattankudy", "Valaichchenai"],
  "Colombo": ["Colombo", "Dehiwala", "Moratuwa", "Kotte", "Maharagama", "Nugegoda", "Homagama", "Avissawella", "Padukka"],
  "Galle": ["Galle", "Ambalangoda", "Elpitiya", "Hikkaduwa", "Koggala", "Karapitiya"],
  "Gampaha": ["Gampaha", "Negombo", "Kelaniya", "Kadawatha", "Minuwangoda", "Wattala", "Peliyagoda", "Ja-Ela"],
  "Hambantota": ["Hambantota", "Tangalle", "Tissamaharama", "Ambalantota", "Beliatta"],
  "Jaffna": ["Jaffna", "Chavakachcheri", "Nallur", "Point Pedro", "Valvettithurai"],
  "Kalutara": ["Kalutara", "Panadura", "Horana", "Beruwala", "Matugama", "Aluthgama", "Bandaragama"],
  "Kandy": ["Kandy", "Gampola", "Nawalapitiya", "Peradeniya", "Katugastota", "Akurana", "Kadugannawa"],
  "Kegalle": ["Kegalle", "Mawanella", "Warakapola", "Rambukkana", "Ruwanwella", "Deraniyagala"],
  "Kilinochchi": ["Kilinochchi", "Paranthan", "Pooneryn"],
  "Kurunegala": ["Kurunegala", "Kuliyapitiya", "Narammala", "Pannala", "Polgahawela", "Giriulla"],
  "Mannar": ["Mannar", "Murunkan", "Pesalai", "Nanattan"],
  "Matale": ["Matale", "Dambulla", "Galewela", "Sigiriya", "Ukuwela"],
  "Matara": ["Matara", "Weligama", "Akuressa", "Dickwella", "Kamburupitiya", "Deniyaya"],
  "Monaragala": ["Monaragala", "Bibile", "Wellawaya", "Kataragama", "Buttala"],
  "Mullaitivu": ["Mullaitivu", "Mankulam", "Oddusuddan", "Puthukkudiyiruppu"],
  "Nuwara Eliya": ["Nuwara Eliya", "Hatton", "Nanu Oya", "Talawakele", "Nawalapitiya", "Maskeliya", "Norwood"],
  "Polonnaruwa": ["Polonnaruwa", "Kaduruwela", "Hingurakgoda", "Medirigiriya", "Welikanda"],
  "Puttalam": ["Puttalam", "Chilaw", "Wennappuwa", "Dankotuwa", "Nattandiya", "Marawila"],
  "Ratnapura": ["Ratnapura", "Balangoda", "Pelmadulla", "Embilipitiya", "Eheliyagoda", "Rakwana"],
  "Trincomalee": ["Trincomalee", "Kinniya", "Mutur", "Kantale", "Nilaveli"],
  "Vavuniya": ["Vavuniya", "Cheddikulam", "Omanthai", "Vavuniya South"],
};

interface EditAdModalProps {
  ad: Ad;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditAdModal({ ad, onClose, onSuccess }: EditAdModalProps) {
  const { token } = useAuth();
  
  const [images, setImages] = useState<string[]>(ad.images || []);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Use district/city natively
  let initialDistrict = ad.district || "";
  let initialCity = ad.city || "";

  const [formData, setFormData] = useState({
    title: ad.title || "",
    brand: ad.brand || "",
    model: ad.model || "",
    year: ad.year?.toString() || "",
    price: ad.price?.toString() || "",
    mileage: ad.mileage?.toString() || "",
    transmission: ad.transmission || "Automatic",
    fuel_type: ad.fuel_type || "Petrol",
    engine_capacity: ad.engine_capacity?.toString() || "",
    contact_number: ad.contact_number || "",
    district: initialDistrict,
    city: initialCity,
    description: ad.description || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "district") {
      setFormData({ ...formData, district: value, city: "" });
    } else if (name === "contact_number") {
      const numericValue = value.replace(/\D/g, "");
      if (numericValue.length <= 10) {
        setFormData({ ...formData, [name]: numericValue });
      }
    } else if (name === "mileage") {
      const numericValue = value.replace(/\D/g, "");
      const formatted = numericValue ? Number(numericValue).toLocaleString("en-US") : "";
      setFormData({ ...formData, [name]: formatted });
    } else if (name === "engine_capacity") {
      const numericValue = value.replace(/\D/g, "");
      setFormData({ ...formData, [name]: numericValue });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    
    if (images.length === 0) {
      setError("Please upload at least one image.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const numericPrice = parseFloat(formData.price);
    const numericYear = parseInt(formData.year);
    const numericMileage = parseInt(formData.mileage.replace(/,/g, ""));

    if (isNaN(numericPrice) || isNaN(numericYear) || isNaN(numericMileage)) {
      setError("Please ensure that Price, Year, and Mileage contain valid numbers.");
      setIsSubmitting(false);
      return;
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.contact_number)) {
      setError("Please enter a valid 10-digit contact number (e.g., 0771234567).");
      setIsSubmitting(false);
      return;
    }

    if (!formData.district) {
      setError("Please select a district.");
      setIsSubmitting(false);
      return;
    }

    if (!formData.city) {
      setError("Please select a city.");
      setIsSubmitting(false);
      return;
    }

    const payload = {
      title: formData.title,
      description: formData.description,
      price: numericPrice,
      brand: formData.brand,
      model: formData.model,
      year: numericYear,
      mileage: numericMileage,
      transmission: formData.transmission,
      fuel_type: formData.fuel_type,
      engine_capacity: formData.engine_capacity,
      contact_number: formData.contact_number,
      images: images,
      district: formData.district,
      city: formData.city
    };

    try {
      const response = await fetch(`https://valuation-model.onrender.com/api/ads/${ad.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const responseText = await response.text();
        let errorData = null;
        try {
          errorData = responseText ? JSON.parse(responseText) : null;
        } catch (parseError) {}

        const msg = errorData?.detail || errorData?.message || `Server Error ${response.status}: ${responseText || response.statusText}`;
        throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
      }

      onSuccess();

    } catch (err: any) {
      setError(err.message || "An error occurred while updating your ad.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl max-h-[90vh] bg-zinc-900 border border-white/10 shadow-2xl rounded-3xl overflow-hidden flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-white/10 bg-black/40">
            <h2 className="text-2xl font-bold text-white">Edit Advertisement</h2>
            <button 
              onClick={onClose}
              className="text-white/50 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 sm:p-8 overflow-y-auto custom-scrollbar">
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/50 text-red-500 text-sm font-medium relative z-10 flex items-start gap-3">
                <Info size={20} className="shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-10">
              
              {/* Section: Overview */}
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-4">
                  <Tag size={20} className="text-primary" /> Ad Overview
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="col-span-1 md:col-span-2">
                     <label className="block text-sm font-semibold text-white/80 mb-2">Ad Title *</label>
                     <input type="text" name="title" required value={formData.title} onChange={handleChange} className="w-full bg-black/50 border border-white/10 rounded-xl py-3.5 px-4 text-white placeholder-white/40 focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner" />
                  </div>
                  
                  <div>
                     <label className="block text-sm font-semibold text-white/80 mb-2">Price (LKR) *</label>
                     <input type="number" name="price" required value={formData.price} onChange={handleChange} className="w-full bg-black/50 border border-white/10 rounded-xl py-3.5 px-4 text-white placeholder-white/40 focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner" />
                  </div>

                  <div>
                     <label className="block text-sm font-semibold text-white/80 mb-2">Contact Number *</label>
                     <input type="text" name="contact_number" required value={formData.contact_number} onChange={handleChange} className="w-full bg-black/50 border border-white/10 rounded-xl py-3.5 px-4 text-white placeholder-white/40 focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner" />
                  </div>
                  
                  <div className="col-span-1 md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                     <div>
                       <label className="block text-sm font-semibold text-white/80 mb-2">District *</label>
                       <div className="relative">
                         <MapPin className="absolute left-4 top-3.5 text-white/40" size={18} />
                         <select
                           name="district"
                           required
                           value={formData.district}
                           onChange={handleChange}
                           className="w-full bg-zinc-900 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner appearance-none"
                         >
                           <option value="" disabled>Select District</option>
                           {Object.keys(sriLankaLocations).map((district) => (
                             <option key={district} value={district}>{district}</option>
                           ))}
                         </select>
                       </div>
                     </div>

                     <div>
                       <label className="block text-sm font-semibold text-white/80 mb-2">City *</label>
                       <div className="relative">
                         <MapPin className="absolute left-4 top-3.5 text-white/40" size={18} />
                         <select
                           name="city"
                           required
                           disabled={!formData.district}
                           value={formData.city}
                           onChange={handleChange}
                           className="w-full bg-zinc-900 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner appearance-none disabled:opacity-50"
                         >
                           <option value="" disabled>Select City</option>
                           {formData.district && sriLankaLocations[formData.district]?.map((city) => (
                             <option key={city} value={city}>{city}</option>
                           ))}
                         </select>
                       </div>
                     </div>
                  </div>
                </div>
              </div>

              {/* Section: Vehicle Details */}
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-4">
                  <Car size={20} className="text-primary" /> Vehicle Specifics
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                     <label className="block text-sm font-semibold text-white/80 mb-2">Brand *</label>
                     <div className="relative">
                       <select name="brand" required value={formData.brand} onChange={handleChange} className="w-full bg-zinc-900 border border-white/10 rounded-xl py-3 pl-4 pr-10 text-white focus:border-primary appearance-none transition-all">
                          <option value="" disabled>Select Brand</option>
                          {brandsModels.map((item) => (
                              <option key={item.brand} value={item.brand}>{item.brand}</option>
                          ))}
                       </select>
                       <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" size={16} />
                     </div>
                  </div>
                  <div>
                     <label className="block text-sm font-semibold text-white/80 mb-2">Model *</label>
                     <input type="text" name="model" required value={formData.model} onChange={handleChange} className="w-full bg-black/50 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/40 focus:border-primary transition-all" />
                  </div>
                  <div>
                     <label className="block text-sm font-semibold text-white/80 mb-2">Year of Manufacture *</label>
                     <input type="number" name="year" required value={formData.year} onChange={handleChange} className="w-full bg-black/50 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/40 focus:border-primary transition-all" />
                  </div>
                  <div>
                     <label className="block text-sm font-semibold text-white/80 mb-2">Mileage (km) *</label>
                     <input type="text" name="mileage" required value={formData.mileage} onChange={handleChange} className="w-full bg-black/50 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/40 focus:border-primary transition-all" />
                  </div>
                  <div>
                     <label className="block text-sm font-semibold text-white/80 mb-2">Transmission *</label>
                     <select name="transmission" value={formData.transmission} onChange={handleChange} className="w-full bg-zinc-900 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-primary appearance-none transition-all">
                        <option value="Automatic">Automatic</option>
                        <option value="Manual">Manual</option>
                        <option value="Tiptronic">Tiptronic</option>
                     </select>
                  </div>
                  <div>
                     <label className="block text-sm font-semibold text-white/80 mb-2">Fuel Type *</label>
                     <select name="fuel_type" value={formData.fuel_type} onChange={handleChange} className="w-full bg-zinc-900 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-primary appearance-none transition-all">
                        <option value="Petrol">Petrol</option>
                        <option value="Diesel">Diesel</option>
                        <option value="Hybrid">Hybrid</option>
                        <option value="Electric">Electric</option>
                     </select>
                  </div>
                  <div>
                     <label className="block text-sm font-semibold text-white/80 mb-2">Engine Capacity (cc) *</label>
                     <input type="text" name="engine_capacity" required value={formData.engine_capacity} onChange={handleChange} className="w-full bg-black/50 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/40 focus:border-primary transition-all" />
                  </div>
                </div>
              </div>

              {/* Section: Description */}
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-4">
                  <AlignLeft size={20} className="text-primary" /> Description
                </h3>
                <div>
                  <textarea name="description" required rows={5} value={formData.description} onChange={handleChange} className="w-full bg-black/50 border border-white/10 rounded-xl py-3.5 px-4 text-white placeholder-white/40 focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner resize-y custom-scrollbar" />
                </div>
              </div>

              {/* Section: Image Upload */}
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-4">
                  <ImagePlus size={20} className="text-primary" /> Photos
                </h3>
                
                <div className="bg-black/30 border border-dashed border-white/20 rounded-2xl p-8 text-center transition-colors hover:border-primary/50 relative">
                  
                  {/* Upload Area */}
                  <CldUploadWidget 
                    uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "unsigned_preset"}
                    options={{ multiple: true, maxFiles: 10 }}
                    onUploadAdded={() => setIsUploadingImage(true)}
                    onSuccess={(result: any) => {
                      setIsUploadingImage(false);
                      if (result?.info?.secure_url) {
                        setImages(prev => [...prev, result.info.secure_url]);
                      }
                    }}
                    onError={() => setIsUploadingImage(false)}
                  >
                    {({ open }) => {
                      return (
                        <div className="flex flex-col items-center justify-center gap-4">
                          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-2">
                             {isUploadingImage ? <Loader2 size={28} className="text-primary animate-spin" /> : <ImagePlus size={28} className="text-white/60" />}
                          </div>
                          <div>
                            <p className="text-white font-medium mb-1">
                              {isUploadingImage ? "Wait, images are uploading..." : "Drag and drop your images or click to browse"}
                            </p>
                            <p className="text-white/40 text-sm mb-4">Supported formats: JPG, PNG. Max 10 images.</p>
                            
                            <button 
                              type="button"
                              onClick={() => open()}
                              disabled={isUploadingImage}
                              className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-all disabled:opacity-50 border border-white/10"
                            >
                               {isUploadingImage ? "Uploading..." : "Select Photos"}
                            </button>
                          </div>
                        </div>
                      );
                    }}
                  </CldUploadWidget>

                  {/* Display uploaded images */}
                  {images.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4 mt-8 pt-6 border-t border-white/10">
                      {images.map((url, i) => (
                        <div key={i} className="relative aspect-square rounded-xl overflow-hidden group bg-black/50 border border-white/10">
                          <img src={url} alt={`Upload ${i}`} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                          <button 
                            type="button" 
                            onClick={() => removeImage(i)}
                            className="absolute top-2 right-2 bg-black/60 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/80 backdrop-blur-sm"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Submit */}
              <div className="pt-6 border-t border-white/10 flex justify-end gap-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-colors text-lg border border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploadingImage}
                  className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl shadow-[0_0_30px_rgba(139,92,246,0.3)] hover:opacity-90 transition-opacity flex justify-center items-center gap-2 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0 text-lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin" size={24} /> Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>

            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
