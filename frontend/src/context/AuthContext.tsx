"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

interface User {
  email: string;
  first_name?: string;
  last_name?: string;
  contact_number?: string;
  gender?: string;
  district?: string;
  city?: string;
}

interface AuthContextType {
  token: string | null;
  user: User | null;
  isAuthModalOpen: boolean;
  authView: "login" | "register";
  isInitialized: boolean;
  openAuthModal: (view?: "login" | "register") => void;
  closeAuthModal: () => void;
  login: (token: string, user?: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authView, setAuthView] = useState<"login" | "register">("login");
  const [isInitialized, setIsInitialized] = useState(false);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
  }, []);

  const fetchUserDetails = async (currentToken: string) => {
    try {
      const res = await fetch("https://valuation-model.onrender.com/auth/me/", {
        headers: {
          "Authorization": `Bearer ${currentToken}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        sessionStorage.setItem("user", JSON.stringify(data));
      }
    } catch (error) {
      console.error("Failed to fetch user details:", error);
    }
  };

  // Load from session storage on mount
  useEffect(() => {
    const storedToken = sessionStorage.getItem("token");
    const storedUser = sessionStorage.getItem("user");
    if (storedToken) {
      setToken(storedToken);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      fetchUserDetails(storedToken);
    }
    setIsInitialized(true);
  }, []);

  // Handle inactivity timeout
  useEffect(() => {
    if (!token) return;

    let timeoutId: NodeJS.Timeout;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      // Log out after 15 minutes of inactivity
      timeoutId = setTimeout(() => {
        logout();
        // Option to notify user
        alert("Your session has expired due to inactivity. Please log in again.");
      }, 15 * 60 * 1000); // 15 minutes
    };

    // Initialize timer
    resetTimer();

    // DOM events that indicate user activity
    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];
    
    events.forEach(e => document.addEventListener(e, resetTimer));

    return () => {
      clearTimeout(timeoutId);
      events.forEach(e => document.removeEventListener(e, resetTimer));
    };
  }, [token, logout]);

  const openAuthModal = (view: "login" | "register" = "login") => {
    setAuthView(view);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = (newToken: string, newUser?: User) => {
    setToken(newToken);
    if (newUser) {
      setUser(newUser);
      sessionStorage.setItem("user", JSON.stringify(newUser));
    }
    sessionStorage.setItem("token", newToken);
    closeAuthModal();
    fetchUserDetails(newToken);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthModalOpen,
        authView,
        isInitialized,
        openAuthModal,
        closeAuthModal,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
