"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Loader2, Trash2, User as UserIcon, ShieldCheck, Mail, MapPin, Gauge, Fuel, Edit3, X, Save } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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
import { Ad } from "@/components/ListingsDashboard";
import { EditAdModal } from "@/components/EditAdModal";
import { useRouter } from "next/navigation";

export function ProfileDashboard() {
  const { token, user, openAuthModal, isInitialized } = useAuth();
  const router = useRouter();

  const [myAds, setMyAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  const [editingAd, setEditingAd] = useState<Ad | null>(null);
  const [refreshAds, setRefreshAds] = useState(0);

  const [profileUser, setProfileUser] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: "",
    last_name: "",
    contact_number: "",
    gender: "Male",
    district: "",
    city: ""
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0 }).format(val);
  };

  useEffect(() => {
    if (!isInitialized) return;

    if (!token) {
      router.push("/");
      openAuthModal("login");
      return;
    }

    const fetchMyAds = async () => {
      try {
        const res = await fetch("https://valuation-model.onrender.com/api/ads/me", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        
        if (!res.ok) {
          throw new Error("Failed to load your advertisements.");
        }
        
        const data = await res.json();
        setMyAds(data);
      } catch (err: any) {
        setError(err.message || "An error occurred while fetching your ads.");
      } finally {
        setLoading(false);
      }
    };

    const fetchProfile = async () => {
      try {
        const res = await fetch("https://valuation-model.onrender.com/auth/me", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setProfileUser(data);
          setEditForm({
            first_name: data.first_name || "",
            last_name: data.last_name || "",
            contact_number: data.contact_number || "",
            gender: data.gender || "Male",
            district: data.district || "",
            city: data.city || ""
          });
        }
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      }
    };

    fetchProfile();

    fetchMyAds();
  }, [token, isInitialized, router, openAuthModal, refreshAds]);

  const handleDeleteAd = async (adId: string) => {
    const confirmDelete = window.confirm("Are you sure you want to permanently delete this advertisement? This action cannot be undone.");
    if (!confirmDelete) return;

    setIsDeletingId(adId);
    try {
      const res = await fetch(`https://valuation-model.onrender.com/api/ads/${adId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Failed to delete ad. Server responded: ${res.status}`);
      }

      // Remove from UI state instantly
      setMyAds(prev => prev.filter(ad => ad.id !== adId));
      
    } catch (err: any) {
      alert(`Error deleting ad: ${err.message}`);
    } finally {
      setIsDeletingId(null);
    }
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "district") {
      setEditForm({ ...editForm, district: value, city: "" });
    } else if (name === "contact_number") {
      const numericValue = value.replace(/\D/g, "");
      if (numericValue.length <= 10) {
        setEditForm({ ...editForm, [name]: numericValue });
      }
    } else {
      setEditForm({ ...editForm, [name]: value });
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    
    // Validations
    if (editForm.contact_number && editForm.contact_number.length !== 10) {
      alert("Contact number must be exactly 10 digits.");
      setIsUpdating(false);
      return;
    }
    
    try {
      const res = await fetch("https://valuation-model.onrender.com/auth/me", {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(editForm)
      });
      
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.detail || "Failed to update profile");
      }
      
      const updatedUser = await res.json();
      setProfileUser(updatedUser);
      setIsEditing(false);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isInitialized || (!token && loading)) {
    return (
      <div className="w-full flex items-center justify-center py-24">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  if (!token) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="w-full relative z-10 glass-panel p-6 sm:p-12 rounded-3xl mt-8 flex flex-col gap-8">
      
      {/* Header Profile Section */}
      <div className="bg-black/30 border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 relative overflow-hidden shadow-inner">
        <div className="absolute top-[-50%] right-[-10%] w-[40%] h-[200%] bg-accent/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center shrink-0 border-4 border-black shadow-2xl relative z-10">
          <UserIcon size={48} className="text-white" />
        </div>
        
        <div className="flex flex-col items-center sm:items-start relative z-10 flex-1 w-full text-center sm:text-left">
          
          <div className="w-full flex flex-col sm:flex-row justify-between items-center sm:items-start gap-4 mb-6">
            <div>
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  {profileUser?.first_name && profileUser?.last_name ? `${profileUser.first_name} ${profileUser.last_name}` : user?.first_name && user?.last_name ? `${user.first_name} ${user.last_name}` : user?.email?.split('@')[0] || "User"}
                </h2>
                <ShieldCheck className="text-green-400" size={24} />
              </div>
              <p className="text-white/60 flex flex-col sm:flex-row items-center gap-4 justify-center sm:justify-start mt-2">
                <span className="flex items-center gap-2"><Mail size={16} /> {profileUser?.email || user?.email}</span>
                {(profileUser?.contact_number || user?.contact_number) && <span className="flex items-center gap-2 text-white/50"><span className="w-1 h-1 rounded-full bg-white/20 hidden sm:block"></span> {profileUser?.contact_number || user?.contact_number}</span>}
                {(profileUser?.district || user?.district) && <span className="flex items-center gap-2 text-white/50"><span className="w-1 h-1 rounded-full bg-white/20 hidden sm:block"></span> {profileUser?.city || user?.city ? `${profileUser?.city || user?.city}, ${profileUser?.district || user?.district}` : profileUser?.district || user?.district}</span>}
              </p>
            </div>

            {!isEditing && (
              <button 
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white font-medium transition-colors"
              >
                <Edit3 size={16} /> Edit Profile
              </button>
            )}
          </div>

          {isEditing && (
            <motion.form 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleUpdateProfile}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-6 mb-6 mt-2"
            >
              <h3 className="text-lg font-bold text-white mb-4">Edit Personal Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-xs font-bold text-white/60 uppercase mb-1">First Name</label>
                  <input type="text" name="first_name" required value={editForm.first_name} onChange={handleEditChange} className="w-full bg-black/50 border border-white/10 rounded-lg py-2.5 px-3 text-white focus:border-primary transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/60 uppercase mb-1">Last Name</label>
                  <input type="text" name="last_name" required value={editForm.last_name} onChange={handleEditChange} className="w-full bg-black/50 border border-white/10 rounded-lg py-2.5 px-3 text-white focus:border-primary transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/60 uppercase mb-1">Contact Number</label>
                  <input type="text" name="contact_number" required value={editForm.contact_number} onChange={handleEditChange} className="w-full bg-black/50 border border-white/10 rounded-lg py-2.5 px-3 text-white focus:border-primary transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/60 uppercase mb-1">Gender</label>
                  <select name="gender" required value={editForm.gender} onChange={handleEditChange} className="w-full bg-zinc-900 border border-white/10 rounded-lg py-2.5 px-3 text-white focus:border-primary transition-all text-sm appearance-none">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/60 uppercase mb-1">District</label>
                  <select name="district" required value={editForm.district} onChange={handleEditChange} className="w-full bg-zinc-900 border border-white/10 rounded-lg py-2.5 px-3 text-white focus:border-primary transition-all text-sm appearance-none">
                    <option value="" disabled>Select District</option>
                    {Object.keys(sriLankaLocations).map((district) => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/60 uppercase mb-1">City</label>
                  <select name="city" required disabled={!editForm.district} value={editForm.city} onChange={handleEditChange} className="w-full bg-zinc-900 border border-white/10 rounded-lg py-2.5 px-3 text-white focus:border-primary transition-all text-sm appearance-none disabled:opacity-50">
                    <option value="" disabled>Select City</option>
                    {editForm.district && sriLankaLocations[editForm.district]?.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 justify-end border-t border-white/10 pt-4">
                <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 text-white/60 hover:text-white transition-colors text-sm font-bold flex items-center gap-1">
                  <X size={16} /> Cancel
                </button>
                <button type="submit" disabled={isUpdating} className="px-5 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg transition-colors shadow-lg shadow-primary/20 text-sm font-bold flex items-center gap-2 disabled:opacity-50">
                  {isUpdating ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} 
                  Save Changes
                </button>
              </div>
            </motion.form>
          )}

          <div className="w-full sm:w-auto bg-black/50 border border-white/5 rounded-xl p-4 flex gap-8">
            <div>
               <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">Active Listings</p>
               <p className="text-2xl font-black text-white">{myAds.length}</p>
            </div>
            <div>
               <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">Account Status</p>
               <p className="text-primary font-bold">Verified</p>
            </div>
          </div>
        </div>
      </div>

      {/* Ads Management Section */}
      <div className="mt-4">
        <h3 className="text-2xl font-bold text-white mb-6 border-b border-white/10 pb-4">My Advertisements</h3>
        
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-primary">
            <Loader2 className="animate-spin mb-4" size={40} />
            <p className="text-white/70">Fetching your listings...</p>
          </div>
        ) : error ? (
          <div className="py-8 px-6 text-center text-red-400 bg-red-500/10 rounded-xl border border-red-500/20">
            <p>{error}</p>
          </div>
        ) : myAds.length === 0 ? (
          <div className="py-16 text-center bg-black/20 rounded-2xl border border-dashed border-white/10">
            <p className="text-xl text-white/50 mb-4">You haven't posted any advertisements yet.</p>
            <button 
              onClick={() => router.push("/post-ad")}
              className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors font-medium border border-white/10"
            >
              Post a Free Ad Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {myAds.map((ad) => (
                <motion.div 
                  key={ad.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  layout
                  className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden group flex flex-col h-full shadow-lg relative"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-zinc-900">
                    {ad.images && ad.images.length > 0 ? (
                      <img src={ad.images[0]} alt={ad.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="flex items-center justify-center w-full h-full text-white/20">No Image</div>
                    )}
                    
                    {/* Status Badge */}
                    <div className="absolute top-3 left-3 bg-green-500/80 backdrop-blur-sm px-2 py-1 rounded text-white font-bold text-xs shadow">
                      Published
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="text-lg font-bold text-white mb-1 line-clamp-1 group-hover:text-primary transition-colors">{ad.title}</h3>
                    <p className="text-xl text-accent font-black tracking-tight mb-4">{formatCurrency(ad.price)}</p>
                    
                    <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs text-white/60 mb-6">
                      <span className="flex items-center gap-1.5"><Gauge size={14} className="text-white/40" /> {ad.mileage.toLocaleString()} km</span>
                      <span className="flex items-center gap-1.5"><Fuel size={14} className="text-white/40" /> {ad.fuel_type}</span>
                      <span className="flex items-center gap-1.5 col-span-2 mt-1"><MapPin size={14} className="text-white/40" /> {ad.city}, {ad.district}</span>
                    </div>

                    <div className="mt-auto pt-4 border-t border-white/10 flex justify-between items-center">
                       <span className="text-white/30 text-xs">Posted {new Date(ad.created_at).toLocaleDateString()}</span>
                       
                       <div className="flex items-center gap-2">
                         <button 
                           onClick={() => setEditingAd(ad)}
                           className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all border border-white/20 text-sm font-bold"
                         >
                           <Edit3 size={16} /> Edit
                         </button>
                         <button 
                           onClick={() => handleDeleteAd(ad.id)}
                           disabled={isDeletingId === ad.id}
                           className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/90 text-red-400 hover:text-white rounded-lg transition-all border border-red-500/20 disabled:opacity-50 text-sm font-bold"
                         >
                           {isDeletingId === ad.id ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
                           Delete
                         </button>
                       </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
      {editingAd && (
        <EditAdModal
          ad={editingAd}
          onClose={() => setEditingAd(null)}
          onSuccess={() => {
            setEditingAd(null);
            setRefreshAds(prev => prev + 1);
          }}
        />
      )}
    </div>
  );
}
