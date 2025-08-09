"use client";
import Image from "next/image";
import { imgLogo1 } from "@/lib/figma-assets";

export default function RootLoading() {
  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-12 w-48">
          <Image src={imgLogo1} alt="MunafaAI" fill sizes="192px" className="object-contain" />
        </div>
        <div className="relative h-1 w-56 overflow-hidden rounded bg-muted">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.2s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        </div>
        <p className="text-xs text-muted-foreground">Loading…</p>
        <style jsx>{`
          @keyframes shimmer { 100% { transform: translateX(100%); } }
        `}</style>
      </div>
    </div>
  );
}



