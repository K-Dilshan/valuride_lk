import { ProfileDashboard } from "@/components/ProfileDashboard";
import Image from "next/image";

export default function ProfilePage() {
  return (
    <main className="relative flex flex-col items-center py-4 px-2 sm:py-12 sm:px-6 lg:px-8 overflow-hidden min-h-[calc(100vh-80px)]">
      {/* Background Image & Overlay */}
      <Image 
        src="/bg.png"
        alt="ValuRide Background"
        fill
        className="fixed inset-0 object-cover -z-50 pointer-events-none brightness-50"
      />
      <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-accent/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[0%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="w-full max-w-6xl relative z-10">
        <ProfileDashboard />
      </div>
    </main>
  );
}
