import { PostAdForm } from "@/components/PostAdForm";
import Image from "next/image";

export default function PostAdPage() {
  return (
    <main className="relative flex flex-col items-center py-8 px-2 sm:py-16 sm:px-6 lg:px-8 min-h-[calc(100vh-80px)] overflow-hidden">
      
      {/* Immersive Tech Background Image */}
      <Image 
        src="/bg.png"
        alt="Tech Automotive Background"
        fill
        priority
        className="fixed inset-0 object-cover -z-50 pointer-events-none brightness-[0.7] contrast-125 saturate-150"
      />

      <div className="absolute top-[-10%] left-[-20%] w-[50%] h-[50%] bg-primary/30 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-20%] w-[50%] h-[50%] bg-accent/30 rounded-full blur-[150px] pointer-events-none" />
      
      {/* Typography Overlay */}
      <div className="w-full text-center mb-4 sm:mb-8 px-4 z-10">
        <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-white leading-[1.2] tracking-wider uppercase drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)]">
          Post Your Ad Now
        </h1>
        <p className="text-primary font-bold tracking-[0.2em] uppercase text-sm sm:text-base mt-4 drop-shadow-[0_2px_5px_rgba(0,0,0,0.8)] max-w-2xl mx-auto">
          Reach thousands of buyers instantly. Provide accurate details to secure the best value for your ride.
        </p>
      </div>

      <div className="w-full z-10">
        <PostAdForm />
      </div>
    </main>
  );
}
