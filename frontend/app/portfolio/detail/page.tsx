"use client";

import React, { useState } from "react";
import Navbar from "@/components/public-facing/shared/Navbar";
import Footer from "@/components/public-facing/shared/Footer";
import Link from "next/link";
import { 
  Sparkles, 
  TrendingUp, 
  Building2, 
  DollarSign, 
  ShieldCheck, 
  Bookmark, 
  MessageSquare, 
  CheckCircle2, 
  Play, 
  FileText, 
  ArrowRight,
  ArrowLeft,
  Share2,
  Check,
  X,
  Download,
  Users,
  BarChart3,
  Calendar,
  Layers,
  Send,
  Zap
} from "lucide-react";

export default function PitchDetailShowcasePage() {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isPlayingVideo, setIsPlayingVideo] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "financials" | "team" | "documents">("overview");
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  // Highly relevant, verified working documentary/pitch videos on Bangladesh Solar Microgrids
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);
  const playlist = [
    {
      id: "k_j5Ux_hPbE",
      title: "Decentralized Solar Microgrid Electrification in Rural Bangladesh",
      source: "DW English Documentary & Innovation Feature",
      duration: "4:12 mins",
    },
    {
      id: "L1vXCYZAYYM",
      title: "SolarGrid Clean Energy Hardware & Architecture",
      source: "CleanTech Venture Series",
      duration: "3:45 mins",
    }
  ];

  const currentVideo = playlist[selectedVideoIndex];
  const videoEmbedUrl = `https://www.youtube-nocookie.com/embed/${currentVideo.id}?autoplay=1&rel=0`;

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySent(true);
    setTimeout(() => {
      setShowInquiryModal(false);
      setInquirySent(false);
      setInquiryMessage("");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-[#10b981]/20">
      <Navbar />

      {/* Breadcrumb & Navigation helper */}
      <section className="bg-slate-900 border-b border-slate-800 text-slate-300 py-3 px-6">
        <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span className="text-slate-600">/</span>
            <Link href="/portfolio" className="hover:text-white transition-colors">Portfolio Directory</Link>
            <span className="text-slate-600">/</span>
            <span className="text-[#10b981] font-medium">SolarGrid Pitch Showcase</span>
          </div>
          <Link 
            href="/portfolio" 
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Showcase Listings</span>
          </Link>
        </div>
      </section>

      {/* Header Banner */}
      <section className="bg-gradient-to-b from-[#064e3b] via-[#085a45] to-[#064e3b] text-white py-12 md:py-16 px-6 relative overflow-hidden">
        <div className="max-w-[1400px] mx-auto relative z-10 space-y-4">
          
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[#10b981] text-xs font-extrabold uppercase tracking-widest font-heading">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Verified Live Pitch • Series A Campaign</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsBookmarked(!isBookmarked)}
                className={`px-4 py-2 rounded-xl text-xs font-bold font-heading transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                  isBookmarked
                    ? "bg-[#10b981] text-[#064e3b]"
                    : "bg-white/10 text-white hover:bg-white/20 border border-white/20"
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>{isBookmarked ? "Bookmarked ✓" : "Bookmark Pitch"}</span>
              </button>

              <button 
                onClick={handleShare}
                title="Copy share link"
                className="px-3 py-2 rounded-xl bg-white/10 text-white hover:bg-white/20 border border-white/20 text-xs font-bold font-heading flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-[#10b981]" />
                    <span className="text-[#10b981]">Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <h1 className="font-heading text-3xl md:text-5xl font-extrabold tracking-tight max-w-4xl">
            SolarGrid Bangladesh: Decentralized Clean Energy Micro-Grids
          </h1>

          <p className="font-body text-slate-200 text-sm md:text-base max-w-3xl leading-relaxed">
            Expanding solar-powered micro-grids across 12 rural agricultural hubs, delivering reliable energy with 18.5% projected IRR and AAA ESG rating.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <span className="bg-white/10 border border-white/15 px-3 py-1 rounded-lg text-xs font-heading font-medium text-slate-200">
              CleanTech &amp; Energy
            </span>
            <span className="bg-white/10 border border-white/15 px-3 py-1 rounded-lg text-xs font-heading font-medium text-slate-200">
              Dhaka &amp; Rangpur Hubs
            </span>
            <span className="bg-white/10 border border-white/15 px-3 py-1 rounded-lg text-xs font-heading font-medium text-slate-200">
              Target: $1.2M
            </span>
            <span className="bg-[#10b981]/20 border border-[#10b981]/30 px-3 py-1 rounded-lg text-xs font-heading font-bold text-[#10b981]">
              70% Funded ($840K)
            </span>
          </div>

        </div>
      </section>

      {/* Main Pitch Details */}
      <main className="max-w-[1400px] mx-auto w-full px-6 py-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Media & Proposal Details (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Pitch Media Player (Fixed & Clear: Real Video Stream) */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm relative group">
            
            {/* Player Toolbar */}
            <div className="p-3.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300 font-heading">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-pulse shrink-0" />
                <span className="font-bold text-white line-clamp-1">{currentVideo.title} ({currentVideo.duration})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg bg-slate-800 p-0.5 border border-slate-700">
                  {playlist.map((item, idx) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setSelectedVideoIndex(idx);
                        setIsPlayingVideo(true);
                      }}
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                        selectedVideoIndex === idx
                          ? "bg-[#10b981] text-[#064e3b]"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {idx === 0 ? "Ground Documentary (BD)" : "CleanTech Pitch"}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setIsPlayingVideo(!isPlayingVideo)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  {isPlayingVideo ? "Show Photo" : "Play Video"}
                </button>
              </div>
            </div>

            {/* Video Container */}
            <div className="relative aspect-video w-full bg-black">
              {isPlayingVideo ? (
                <iframe
                  key={currentVideo.id}
                  src={videoEmbedUrl}
                  title={currentVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="relative w-full h-full">
                  <img
                    src="https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=1200&q=80"
                    alt="SolarGrid Pitch Cover"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-slate-950/50 flex flex-col items-center justify-center gap-3">
                    <button
                      onClick={() => setIsPlayingVideo(true)}
                      className="w-16 h-16 rounded-full bg-[#10b981] text-[#064e3b] flex items-center justify-center shadow-2xl hover:scale-110 transition-transform cursor-pointer"
                      title="Play Founder Pitch Video"
                    >
                      <Play className="w-7 h-7 fill-[#064e3b] ml-1" />
                    </button>
                    <span className="text-white text-xs font-heading font-bold bg-black/60 px-3 py-1.5 rounded-full backdrop-blur-xs">
                      Click to Watch Verified Video Pitch
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Video Timeline / Key Chapters */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 font-body">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#10b981]" />
                <span className="font-semibold text-slate-800">Pitch Highlights:</span>
                <span className="text-slate-500 hidden sm:inline">00:15 Problem • 01:20 Unit Economics • 02:40 Traction • 03:20 Series A Allocation</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#064e3b] font-bold font-heading">
                <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
                <span>Video Authenticity Verified by Investra Review Board</span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs (Making the whole page clear and structured) */}
          <div className="border-b border-slate-200 flex gap-2 sm:gap-6 overflow-x-auto pb-px">
            {[
              { id: "overview", label: "Executive Overview", icon: FileText },
              { id: "financials", label: "Financials & Unit Economics", icon: BarChart3 },
              { id: "team", label: "Founding Team", icon: Users },
              { id: "documents", label: "Due Diligence Dossier", icon: ShieldCheck }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2 py-3 px-3 border-b-2 text-xs sm:text-sm font-heading font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#064e3b] text-[#064e3b]"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-[#10b981]" : "text-slate-400"}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: EXECUTIVE OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              
              {/* Executive Summary */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#10b981] font-heading">
                    Executive Investment Thesis
                  </span>
                  <h2 className="font-heading font-black text-xl text-slate-800">
                    Empowering Off-Grid Agricultural Communities via Clean Energy
                  </h2>
                </div>

                <p className="text-xs md:text-sm text-slate-600 font-body leading-relaxed">
                  SolarGrid Bangladesh operates 28 active solar micro-grids serving 14,000+ rural households, agricultural pumps, and cold-storage facilities. This Series A funding round ($1.2M target) will directly finance hardware deployment for 12 new high-density micro-grids equipped with proprietary IoT smart-meters and automated mobile payment routing.
                </p>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="text-[10px] uppercase font-bold text-slate-400 font-heading">Post-Money Valuation</div>
                    <div className="font-heading font-extrabold text-base text-slate-800 mt-0.5">$4.5 Million</div>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="text-[10px] uppercase font-bold text-slate-400 font-heading">Projected IRR</div>
                    <div className="font-heading font-extrabold text-base text-[#064e3b] mt-0.5">18.5% / Year</div>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="text-[10px] uppercase font-bold text-slate-400 font-heading">Minimum Check</div>
                    <div className="font-heading font-extrabold text-base text-slate-800 mt-0.5">$5,000</div>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="text-[10px] uppercase font-bold text-slate-400 font-heading">Round Stage</div>
                    <div className="font-heading font-extrabold text-base text-[#10b981] mt-0.5">Series A (70% Done)</div>
                  </div>
                </div>
              </div>

              {/* Problem & Solution Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                    <Zap className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading font-bold text-base text-slate-800">The Problem</h3>
                  <p className="text-xs text-slate-600 font-body leading-relaxed">
                    Over 4 million rural farmers in northern Bangladesh face recurring grid blackouts of 6-10 hours daily. Diesel generators cost 4× more per kilowatt-hour, eating up to 35% of farmers&apos; seasonal harvest margins.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#064e3b]">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading font-bold text-base text-slate-800">Our Solution</h3>
                  <p className="text-xs text-slate-600 font-body leading-relaxed">
                    SolarGrid deploys modular 50kW solar farms with 240kWh battery storage and pay-as-you-go IoT meters. Farmers pay 40% less than diesel, while SolarGrid locks in recurring 10-year Power Purchase Agreements (PPAs).
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: FINANCIALS & UNIT ECONOMICS */}
          {activeTab === "financials" && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <div className="space-y-1">
                <h3 className="font-heading font-black text-xl text-slate-800">Financial Performance &amp; Unit Economics</h3>
                <p className="text-xs text-slate-500 font-body">Audited metrics verified by third-party financial accounting partner.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 font-heading">Current Annual ARR</span>
                  <div className="text-xl font-heading font-black text-slate-800">$480,000</div>
                  <span className="text-[11px] text-[#10b981] font-bold">+42% YoY Growth</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 font-heading">Gross Profit Margin</span>
                  <div className="text-xl font-heading font-black text-slate-800">62.5%</div>
                  <span className="text-[11px] text-slate-500 font-medium">After battery depreciation</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 font-heading">Payback Per Hub</span>
                  <div className="text-xl font-heading font-black text-slate-800">14 Months</div>
                  <span className="text-[11px] text-slate-500 font-medium">10-year PPA contracts</span>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100">
                <h4 className="font-heading font-bold text-sm text-slate-800">Series A Capital Allocation ($1,200,000)</h4>
                <div className="space-y-2">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-heading font-bold">
                      <span className="text-slate-700">Hardware Deployment (Solar Panels, Batteries, Inverters)</span>
                      <span className="text-[#064e3b]">60% ($720,000)</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#064e3b] rounded-full w-[60%]" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-heading font-bold">
                      <span className="text-slate-700">IoT Smart Metering &amp; bKash/Nagad Payment Software</span>
                      <span className="text-[#10b981]">20% ($240,000)</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#10b981] rounded-full w-[20%]" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-heading font-bold">
                      <span className="text-slate-700">Working Capital, Land Leases &amp; Operations</span>
                      <span className="text-slate-600">20% ($240,000)</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-slate-400 rounded-full w-[20%]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FOUNDING TEAM */}
          {activeTab === "team" && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <div className="space-y-1">
                <h3 className="font-heading font-black text-xl text-slate-800">Leadership &amp; Execution Team</h3>
                <p className="text-xs text-slate-500 font-body">Deep domain expertise in renewable infrastructure, IoT systems, and venture finance.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-4">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
                    alt="Farhana Ahmed"
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white shadow-2xs"
                  />
                  <div className="space-y-1">
                    <h4 className="font-heading font-bold text-sm text-slate-800">Farhana Ahmed</h4>
                    <p className="text-xs text-[#064e3b] font-semibold">Founder &amp; Chief Executive Officer</p>
                    <p className="text-[11px] text-slate-500 font-body leading-relaxed">
                      Ex-IDCOL Energy Analyst, 8+ years building distributed clean-energy infrastructure in South Asia.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-4">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                    alt="Tanvir Rahman"
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white shadow-2xs"
                  />
                  <div className="space-y-1">
                    <h4 className="font-heading font-bold text-sm text-slate-800">Tanvir Rahman</h4>
                    <p className="text-xs text-[#064e3b] font-semibold">Chief Technology Officer</p>
                    <p className="text-[11px] text-slate-500 font-body leading-relaxed">
                      BUET Electrical Engineering graduate, designed custom smart metering firmware with 99.98% telemetry uptime.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DUE DILIGENCE & DOCUMENTS */}
          {activeTab === "documents" && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <div className="space-y-1">
                <h3 className="font-heading font-black text-xl text-slate-800">Due Diligence &amp; Legal Verification</h3>
                <p className="text-xs text-slate-500 font-body">All documents have been verified under Investra compliance protocols.</p>
              </div>

              <div className="space-y-3">
                {[
                  { name: "SolarGrid Series A Pitch Deck (PDF)", size: "4.8 MB", date: "Updated Nov 2026" },
                  { name: "3-Year Audited Financial Model & Forecast (XLSX)", size: "2.1 MB", date: "Q3 2026 Audit" },
                  { name: "Bangladesh Energy Regulatory Commission License (PDF)", size: "1.4 MB", date: "Verified Active" },
                  { name: "ESG Environmental Impact Assessment (AAA)", size: "3.2 MB", date: "Independent Stamp" }
                ].map((doc, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#064e3b]">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold font-heading text-slate-800">{doc.name}</div>
                        <div className="text-[10px] text-slate-400 font-body">{doc.size} • {doc.date}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => alert(`Accessing ${doc.name}. Download request sent to your registered account.`)}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold font-heading flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-500" />
                      <span>Download</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Funding Progress & Interactive Action Card (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-lg space-y-6 sticky top-24">
            
            {/* Funding Target Progress Segment */}
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#10b981] font-heading">
                Campaign Progress
              </span>
              <div className="flex items-baseline justify-between">
                <div className="font-heading font-black text-2xl text-slate-800">$840,000</div>
                <div className="text-xs font-extrabold text-[#064e3b] font-heading">70% of $1.2M</div>
              </div>

              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden mt-2">
                <div className="bg-[#10b981] h-full rounded-full w-[70%]" />
              </div>
              
              <div className="flex justify-between text-[11px] font-bold font-heading text-slate-500 pt-1">
                <span>$360,000 Remaining</span>
                <span>142 Active Investors</span>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Quick Deal Summary */}
            <div className="space-y-2.5 text-xs font-body">
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Security Type:</span>
                <span className="font-bold text-slate-800 font-heading">Preferred Series A Equity</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Min Investment:</span>
                <span className="font-bold text-slate-800 font-heading">$5,000 USD</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Target Annual IRR:</span>
                <span className="font-bold text-[#064e3b] font-heading">18.5%</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Vetting Score:</span>
                <span className="font-bold text-[#10b981] font-heading">AAA (Verified)</span>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Direct Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => setShowInquiryModal(true)}
                className="w-full bg-[#064e3b] hover:bg-[#043c2e] text-white font-heading font-extrabold py-3.5 rounded-xl text-xs transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-[#10b981]" />
                <span>Contact Founder &amp; Request Deck</span>
              </button>

              <Link
                href="/compare"
                className="w-full border border-slate-200 hover:border-[#064e3b] hover:bg-slate-50 text-slate-700 font-heading font-bold py-3 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 text-center"
              >
                <span>Compare Deal vs Other Startups</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                href="/portfolio"
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-heading font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 text-center"
              >
                <span>Browse All Portfolio Listings</span>
              </Link>
            </div>

            {/* Investor Protection Badge */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 font-body flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#10b981] shrink-0" />
              <span>Full compliance &amp; audited documents available to verified investors.</span>
            </div>

          </div>

        </div>

      </main>

      {/* Direct Founder Inquiry Modal */}
      {showInquiryModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative border border-slate-100">
            <button
              onClick={() => setShowInquiryModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {inquirySent ? (
              <div className="text-center py-8 space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-[#064e3b] flex items-center justify-center mx-auto">
                  <Check className="w-7 h-7" />
                </div>
                <h3 className="font-heading font-black text-xl text-slate-800">Inquiry Sent Successfully!</h3>
                <p className="text-xs text-slate-500 font-body max-w-xs mx-auto">
                  Founder Farhana Ahmed has been notified. You will receive the pitch deck and private room link via email shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendInquiry} className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#10b981] font-heading">Direct Inquiry</span>
                  <h3 className="font-heading font-black text-xl text-slate-800">
                    Connect with SolarGrid Founder
                  </h3>
                  <p className="text-xs text-slate-500 font-body">
                    Send a direct note to Farhana Ahmed (CEO) to schedule an investor call or request the full financial data room.
                  </p>
                </div>

                <div className="space-y-2 text-left">
                  <label className="text-xs font-bold text-slate-700 font-heading">Your Message / Check Size Interest</label>
                  <textarea
                    required
                    rows={4}
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    placeholder="Hello Farhana, I am interested in SolarGrid's Series A round. I would like to review the unit economics and discuss a $25K ticket..."
                    className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#064e3b] bg-slate-50 font-body"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowInquiryModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold font-heading cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#064e3b] hover:bg-[#043c2e] text-white text-xs font-bold font-heading flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Send className="w-3.5 h-3.5 text-[#10b981]" />
                    <span>Send Inquiry to Founder</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
