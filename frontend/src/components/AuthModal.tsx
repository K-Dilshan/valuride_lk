"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Lock, User, Phone, Users, MapPin, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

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

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, authView, openAuthModal, login } = useAuth();
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    contact_number: "",
    gender: "Male",
    district: "",
    city: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "district") {
      setFormData({ ...formData, district: value, city: "" });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const resetForm = (keepMessages = false) => {
    setFormData({
      email: "",
      password: "",
      first_name: "",
      last_name: "",
      contact_number: "",
      gender: "Male",
      district: "",
      city: ""
    });
    if (!keepMessages) clearMessages();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    clearMessages();
    
    try {
      const response = await fetch("https://valuation-model.onrender.com/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email, password: formData.password })
      });
      
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const backendError = data?.detail || data?.message || "Invalid credentials";
        const errorMessage = typeof backendError === 'string' ? backendError : JSON.stringify(backendError);
        throw new Error(errorMessage);
      }
      
      const token = data?.access_token || data?.token;
      
      if (token) {
        login(token, { email: formData.email });
        resetForm();
      } else {
        throw new Error("Token not received from server");
      }
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    clearMessages();
    
    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!formData.first_name.trim() || !nameRegex.test(formData.first_name.trim())) {
      setError("First name must contain only letters.");
      setIsLoading(false);
      return;
    }
    if (!formData.last_name.trim() || !nameRegex.test(formData.last_name.trim())) {
      setError("Last name must contain only letters.");
      setIsLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address.");
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      setIsLoading(false);
      return;
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.contact_number)) {
      setError("Contact number must contain exactly 10 digits.");
      setIsLoading(false);
      return;
    }

    if (!formData.district) {
      setError("Please select a district.");
      setIsLoading(false);
      return;
    }

    if (!formData.city) {
      setError("Please select a city.");
      setIsLoading(false);
      return;
    }

    try {
      const payload = {
        email: formData.email,
        password: formData.password,
        first_name: formData.first_name,
        last_name: formData.last_name,
        contact_number: formData.contact_number,
        gender: formData.gender,
        district: formData.district,
        city: formData.city
      };
      
      const response = await fetch("https://valuation-model.onrender.com/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
         const errorData = await response.json().catch(() => ({}));
         throw new Error(errorData.detail || "Registration failed. Please check your details.");
      }
      
      resetForm(true);
      setSuccess("Account created successfully! You can now sign in.");
      openAuthModal("login");
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthModalOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuthModal}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-zinc-900/90 border border-white/10 shadow-2xl shadow-primary/20 rounded-2xl overflow-hidden backdrop-blur-xl"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-white/10">
            <h2 className="text-xl font-bold text-white">
              {authView === "login" ? "Welcome Back" : "Create Account"}
            </h2>
            <button 
              onClick={closeAuthModal}
              className="text-white/50 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="p-6">
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/50 text-red-500 text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 rounded-lg bg-green-500/10 border border-green-500/50 text-green-500 text-sm">
                {success}
              </div>
            )}

            {authView === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-white/50" size={18} />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-white/50" size={18} />
                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:opacity-90 transition-opacity flex justify-center items-center"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Sign In"}
                </button>
                <div className="text-center mt-4 text-sm text-white/60">
                  Don't have an account?{" "}
                  <button 
                    type="button" 
                    onClick={() => { resetForm(); openAuthModal("register"); }}
                    className="text-accent hover:text-white font-semibold transition-colors"
                  >
                    Sign Up
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4 max-h-[60vh] overflow-y-auto pr-1 custom-scrollbar">
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-white/50" size={18} />
                    <input
                      type="text"
                      name="first_name"
                      placeholder="First Name"
                      required
                      value={formData.first_name}
                      onChange={handleChange}
                      className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                    />
                  </div>
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-white/50" size={18} />
                    <input
                      type="text"
                      name="last_name"
                      placeholder="Last Name"
                      required
                      value={formData.last_name}
                      onChange={handleChange}
                      className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-white/50" size={18} />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-white/50" size={18} />
                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                  />
                </div>

                <div className="relative">
                  <Phone className="absolute left-3 top-3 text-white/50" size={18} />
                  <input
                    type="text"
                    name="contact_number"
                    placeholder="Contact Number"
                    required
                    value={formData.contact_number}
                    onChange={handleChange}
                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                  />
                </div>

                <div className="relative">
                  <Users className="absolute left-3 top-3 text-white/50" size={18} />
                  <select
                    name="gender"
                    required
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm appearance-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-white/50" size={18} />
                    <select
                      name="district"
                      required
                      value={formData.district}
                      onChange={handleChange}
                      className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm appearance-none"
                    >
                      <option value="" disabled>Select District</option>
                      {Object.keys(sriLankaLocations).map((district) => (
                        <option key={district} value={district}>{district}</option>
                      ))}
                    </select>
                  </div>

                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-white/50" size={18} />
                    <select
                      name="city"
                      required
                      disabled={!formData.district}
                      value={formData.city}
                      onChange={handleChange}
                      className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm appearance-none disabled:opacity-50"
                    >
                      <option value="" disabled>Select City</option>
                      {formData.district && sriLankaLocations[formData.district]?.map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 mt-2 rounded-xl bg-white text-black font-bold shadow-md hover:bg-white/90 transition-colors flex justify-center items-center"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Create Account"}
                </button>
                <div className="text-center mt-4 text-sm text-white/60">
                  Already have an account?{" "}
                  <button 
                    type="button" 
                    onClick={() => { resetForm(); openAuthModal("login"); }}
                    className="text-white hover:text-accent font-semibold transition-colors"
                  >
                    Sign In
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
