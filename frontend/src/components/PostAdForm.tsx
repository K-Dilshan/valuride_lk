"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Loader2, ImagePlus, X, CheckCircle, Tag, Car, MapPin, AlignLeft, Info, ChevronDown } from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import brandsModelsData from "@/data/brandsModels.json";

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

export function PostAdForm() {
  const { token, openAuthModal } = useAuth();
  
  const [images, setImages] = useState<string[]>([]);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    brand: "",
    model: "",
    year: "",
    price: "",
    mileage: "",
    transmission: "Automatic",
    fuel_type: "Petrol",
    engine_capacity: "",
    contact_number: "",
    district: "",
    city: "",
    description: "",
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
    if (!token) {
      openAuthModal("login");
      return;
    }
    
    if (images.length === 0) {
      setError("Please upload at least one image.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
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

    console.log("=== DEBUG: Sending Payload ===");
    console.log(JSON.stringify(payload, null, 2));
    console.log("Token:", token);

    try {
      const response = await fetch("https://valuation-model.onrender.com/api/ads/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      console.log("=== DEBUG: Response Status ===");
      console.log("Status:", response.status, response.statusText);

      const responseText = await response.text();
      console.log("Raw Response Body:", responseText);

      let errorData = null;
      try {
        errorData = responseText ? JSON.parse(responseText) : null;
      } catch (parseError) {
        console.error("Failed to parse response as JSON", parseError);
      }

      if (!response.ok) {
        const msg = errorData?.detail || errorData?.message || `Server Error ${response.status}: ${responseText || response.statusText}`;
        throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
      }

      setSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // Reset form
      setFormData({
        title: "",
        brand: "",
        model: "",
        year: "",
        price: "",
        mileage: "",
        transmission: "Automatic",
        fuel_type: "Petrol",
        engine_capacity: "",
        contact_number: "",
        district: "",
        city: "",
        description: "",
      });
      setImages([]);

    } catch (err: any) {
      setError(err.message || "An error occurred while posting your ad.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="w-full max-w-3xl mx-auto mt-12 bg-green-500/10 border border-green-500/30 p-12 rounded-3xl text-center glass-panel backdrop-blur-xl shadow-[0_0_50px_rgba(34,197,94,0.15)] relative overflow-hidden">
         <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/20 rounded-full blur-[100px] pointer-events-none" />
         <CheckCircle size={64} className="text-green-400 mx-auto mb-6" />
         <h2 className="text-3xl font-bold text-white mb-4">Ad Posted Successfully!</h2>
         <p className="text-white/70 mb-8 text-lg">Your vehicle has been successfully listed on ValuRideLK.</p>
         <button 
           onClick={() => setSuccess(false)}
           className="px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-white/90 transition-colors shadow-lg shadow-white/10"
         >
           Post Another Ad
         </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto mt-12 glass-panel p-8 sm:p-12 rounded-3xl relative overflow-hidden shadow-2xl backdrop-blur-2xl border border-white/5 bg-black/40">
      
      {/* Decorative Blur */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/20 rounded-full blur-[100px] pointer-events-none" />

      {error && (
        <div className="mb-8 p-4 rounded-xl bg-red-500/10 border border-red-500/50 text-red-500 text-sm font-medium relative z-10 flex items-start gap-3">
          <Info size={20} className="shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="relative z-10 space-y-10">
        
        {/* Section: Overview */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-4">
            <Tag size={20} className="text-primary" /> Ad Overview
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-1 md:col-span-2">
               <label className="block text-sm font-semibold text-white/80 mb-2">Ad Title *</label>
               <input type="text" name="title" required value={formData.title} onChange={handleChange} placeholder="e.g. Pristine Toyota Aqua 2018 for Sale" className="w-full bg-black/50 border border-white/10 rounded-xl py-3.5 px-4 text-white placeholder-white/40 focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner" />
            </div>
            
            <div>
               <label className="block text-sm font-semibold text-white/80 mb-2">Price (LKR) *</label>
               <input type="number" name="price" required value={formData.price} onChange={handleChange} placeholder="e.g. 5500000" className="w-full bg-black/50 border border-white/10 rounded-xl py-3.5 px-4 text-white placeholder-white/40 focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner" />
            </div>

            <div>
               <label className="block text-sm font-semibold text-white/80 mb-2">Contact Number *</label>
               <input type="text" name="contact_number" required value={formData.contact_number} onChange={handleChange} placeholder="e.g. 0771234567" className="w-full bg-black/50 border border-white/10 rounded-xl py-3.5 px-4 text-white placeholder-white/40 focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner" />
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
               <input type="text" name="model" required value={formData.model} onChange={handleChange} placeholder="e.g. Aqua" className="w-full bg-black/50 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/40 focus:border-primary transition-all" />
            </div>
            <div>
               <label className="block text-sm font-semibold text-white/80 mb-2">Year of Manufacture *</label>
               <input type="number" name="year" required value={formData.year} onChange={handleChange} placeholder="e.g. 2018" className="w-full bg-black/50 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/40 focus:border-primary transition-all" />
            </div>
            <div>
               <label className="block text-sm font-semibold text-white/80 mb-2">Mileage (km) *</label>
               <input type="text" name="mileage" required value={formData.mileage} onChange={handleChange} placeholder="e.g. 45000" className="w-full bg-black/50 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/40 focus:border-primary transition-all" />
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
               <input type="text" name="engine_capacity" required value={formData.engine_capacity} onChange={handleChange} placeholder="e.g. 1500" className="w-full bg-black/50 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/40 focus:border-primary transition-all" />
            </div>
          </div>
        </div>

        {/* Section: Description */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-4">
            <AlignLeft size={20} className="text-primary" /> Description
          </h3>
          <div>
            <textarea name="description" required rows={5} value={formData.description} onChange={handleChange} placeholder="Describe the vehicle's condition, features, history, etc..." className="w-full bg-black/50 border border-white/10 rounded-xl py-3.5 px-4 text-white placeholder-white/40 focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner resize-y custom-scrollbar" />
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
        <div className="pt-6 border-t border-white/10 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || isUploadingImage}
            className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-primary to-accent text-white font-bold rounded-xl shadow-[0_0_30px_rgba(139,92,246,0.3)] hover:opacity-90 transition-opacity flex justify-center items-center gap-2 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0 text-lg"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" size={24} /> Processing...
              </>
            ) : (
              "Publish Advertisement"
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
