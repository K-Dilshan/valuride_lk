import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ValuRide LK - Vehicle Valuation & Prediction",
  description: "Get the current valuation and future price prediction for any vehicle in Sri Lanka.",
};

import { Navbar } from "@/components/Navbar";
import { AuthProvider } from "@/context/AuthContext";
import { AuthModal } from "@/components/AuthModal";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} antialiased min-h-screen relative flex flex-col`}
      >
        <AuthProvider>
          <Navbar />
          <div className="flex-1 w-full">
            {children}
          </div>
          <AuthModal />
        </AuthProvider>
      </body>
    </html>
  );
}
