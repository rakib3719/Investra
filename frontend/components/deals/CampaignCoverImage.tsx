"use client";

import React, { useState } from "react";
import {
  Building2,
  Cpu,
  ShieldCheck,
  Sprout,
  TrendingUp,
  Zap,
} from "lucide-react";

interface CampaignCoverImageProps {
  src?: string | null;
  alt: string;
  categoryName?: string;
  className?: string;
  aspectClassName?: string;
}

export function CampaignCoverImage({
  src,
  alt,
  categoryName = "Venture",
  className = "",
  aspectClassName = "h-52 w-full",
}: CampaignCoverImageProps) {
  const [hasError, setHasError] = useState(false);

  // Generate 2 initials from title
  const initials = React.useMemo(() => {
    if (!alt) return "IN";
    const words = alt.trim().split(/\s+/).filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }, [alt]);

  // Sector-based style presets
  const sectorTheme = React.useMemo(() => {
    const cat = categoryName.toLowerCase();
    if (cat.includes("clean") || cat.includes("energy") || cat.includes("solar")) {
      return {
        bg: "from-[#064e3b] via-[#043c2e] to-[#022c22]",
        accent: "text-emerald-400 bg-emerald-500/20 border-emerald-400/30",
        icon: Zap,
        glow: "bg-emerald-400/20",
        label: "Clean Energy Venture",
      };
    }
    if (cat.includes("fintech") || cat.includes("finance") || cat.includes("bank")) {
      return {
        bg: "from-[#0f172a] via-[#1e293b] to-[#1e3a8a]",
        accent: "text-blue-400 bg-blue-500/20 border-blue-400/30",
        icon: TrendingUp,
        glow: "bg-blue-400/20",
        label: "FinTech Infrastructure",
      };
    }
    if (cat.includes("agri") || cat.includes("farm")) {
      return {
        bg: "from-[#14532d] via-[#166534] to-[#365314]",
        accent: "text-lime-400 bg-lime-500/20 border-lime-400/30",
        icon: Sprout,
        glow: "bg-lime-400/20",
        label: "AgriTech Telemetry",
      };
    }
    if (cat.includes("saas") || cat.includes("tech") || cat.includes("ai") || cat.includes("software")) {
      return {
        bg: "from-[#1e1b4b] via-[#312e81] to-[#0f172a]",
        accent: "text-indigo-400 bg-indigo-500/20 border-indigo-400/30",
        icon: Cpu,
        glow: "bg-indigo-400/20",
        label: "SaaS & AI Enterprise",
      };
    }
    return {
      bg: "from-[#064e3b] via-[#043c2e] to-[#02231b]",
      accent: "text-emerald-300 bg-emerald-500/20 border-emerald-400/30",
      icon: Building2,
      glow: "bg-emerald-400/20",
      label: "Verified Venture",
    };
  }, [categoryName]);

  const Icon = sectorTheme.icon;

  if (!src || hasError) {
    return (
      <div
        className={`relative ${aspectClassName} overflow-hidden bg-gradient-to-br ${sectorTheme.bg} flex items-center justify-center select-none ${className}`}
      >
        {/* Ambient Blur Glows */}
        <div
          className={`absolute -top-12 -right-12 w-40 h-40 rounded-full ${sectorTheme.glow} blur-2xl pointer-events-none`}
        />
        <div
          className={`absolute -bottom-12 -left-12 w-40 h-40 rounded-full ${sectorTheme.glow} blur-2xl pointer-events-none`}
        />

        {/* Faded Watermark Icon */}
        <div className="absolute right-3 bottom-1 text-white/5 pointer-events-none">
          <Icon className="w-36 h-36" strokeWidth={1} />
        </div>

        {/* Subtle Radial Mesh */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.06),transparent_70%)] pointer-events-none" />

        {/* Center Monogram / Brand Emblem */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 py-2">
          <div className="flex items-center gap-2 mb-2">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center font-heading font-black text-lg shadow-lg border backdrop-blur-md ${sectorTheme.accent}`}
            >
              {initials}
            </div>
          </div>
          <p className="text-xs font-heading font-bold text-white/90 tracking-wide line-clamp-1 max-w-[220px]">
            {alt}
          </p>
          <div className="inline-flex items-center gap-1 mt-1 text-[10px] text-white/70 font-medium font-body">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>{sectorTheme.label}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      loading="lazy"
      className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${className}`}
    />
  );
}
