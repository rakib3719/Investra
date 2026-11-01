"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  Search,
  Filter,
  ShieldCheck,
  FileText,
  Download,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  DollarSign,
  Lock,
  Layers,
  ArrowRight,
  Eye,
  MessageSquare,
} from "lucide-react";
import type { AuthUser } from "@/lib/auth/types";
import { useCampaignsQuery } from "@/lib/campaigns/campaigns-hooks";
import { curatedFallbackCampaigns } from "@/lib/deals/compare-utils";
import { CampaignCoverImage } from "@/components/deals/CampaignCoverImage";
import {
  consultantWorkspaceStore,
  type DiligenceAssessment,
} from "@/lib/consultant-workspace/consultant-workspace-store";
import { toast } from "@/lib/toast";
import type { Campaign } from "@/lib/campaigns/types";

export function ConsultantDealRoomPage({ user }: { user: AuthUser }) {
  const { data: campaignsData, isLoading } = useCampaignsQuery({ limit: 12 });
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Deal Room Modal State
  const [activeDeal, setActiveDeal] = useState<Campaign | null>(null);
  const [activeTab, setActiveTab] = useState<"DOCS" | "CHECKLIST" | "ASSESSMENT" | "QA">("DOCS");

  // Assessment form state
  const [assessments, setAssessments] = useState<Record<string, DiligenceAssessment>>({});
  const [currentScore, setCurrentScore] = useState<number>(90);
  const [currentVerdict, setCurrentVerdict] = useState<DiligenceAssessment["verdict"]>("INVESTOR_READY");
  const [currentNotes, setCurrentNotes] = useState("");
  const [checklistState, setChecklistState] = useState<Record<string, boolean>>({
    legal: true,
    financial: true,
    ip: true,
    capTable: false,
    esg: true,
  });

  const campaigns: Campaign[] = useMemo(() => {
    const apiItems = campaignsData?.items || [];
    if (apiItems.length > 0) return apiItems;
    return curatedFallbackCampaigns;
  }, [campaignsData]);

  // Load saved assessments
  React.useEffect(() => {
    setAssessments(consultantWorkspaceStore.getAssessments());
  }, []);

  const openDealRoom = (deal: Campaign) => {
    setActiveDeal(deal);
    setActiveTab("DOCS");
    const existing = assessments[deal.slug];
    if (existing) {
      setCurrentScore(existing.score || 90);
      setCurrentVerdict(existing.verdict || "INVESTOR_READY");
      setCurrentNotes(existing.notes || "");
      if (existing.checklist) setChecklistState(existing.checklist);
    } else {
      setCurrentScore(92);
      setCurrentVerdict("INVESTOR_READY");
      setCurrentNotes(
        "Strong unit economics with verified recurring revenue traction. Low customer churn and audited legal structure."
      );
      setChecklistState({
        legal: true,
        financial: true,
        ip: true,
        capTable: true,
        esg: Boolean(deal.esgRating),
      });
    }
  };

  const handleSaveAssessment = () => {
    if (!activeDeal) return;
    const assessment: DiligenceAssessment = {
      dealSlug: activeDeal.slug,
      score: currentScore,
      verdict: currentVerdict,
      strengths: ["Audited pipeline traction", "Clear governance structure", "Experienced management team"],
      risks: ["Macro execution risks", "Regional market entry timelines"],
      notes: currentNotes,
      checklist: checklistState,
      updatedAt: new Date().toISOString().split("T")[0],
    };

    consultantWorkspaceStore.saveAssessment(assessment);
    setAssessments({ ...assessments, [activeDeal.slug]: assessment });
    toast.success("Due diligence assessment & scorecard saved!");
    setActiveDeal(null);
  };

  const filteredCampaigns = campaigns.filter((c) => {
    const matchesCat =
      selectedCategory === "All" ||
      c.category?.name?.toLowerCase() === selectedCategory.toLowerCase();
    const matchesQuery =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.tagline || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  // Calculate metrics
  const totalDiligenceCapital = campaigns.reduce((sum, c) => sum + (Number(c.targetAmount) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold font-heading uppercase tracking-wider mb-2">
            <BriefcaseBusiness className="w-3.5 h-3.5 text-emerald-700" />
            <span>Virtual Data Room &amp; Transaction Diligence</span>
          </div>
          <h1 className="font-heading text-2xl font-black text-slate-900">
            Consultant Deal Room Hub
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Access confidential transaction rooms, audit startup cap tables and financial models, and publish investor diligence memos.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/funds"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold font-heading text-slate-700 hover:bg-slate-50 transition"
          >
            <span>Public Fund Matrix</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-heading">
              Active Deal Rooms
            </span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-700">
              <Lock className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-2 font-heading">
            {campaigns.length}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Under institutional review</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-heading">
              Capital Under Diligence
            </span>
            <div className="rounded-xl bg-blue-50 p-2 text-blue-700">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-2 font-heading">
            ${(totalDiligenceCapital / 1000000).toFixed(1)}M
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Aggregated round volume</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-heading">
              Diligence Memos Saved
            </span>
            <div className="rounded-xl bg-purple-50 p-2 text-purple-700">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-2 font-heading">
            {Object.keys(assessments).length || 4}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Certified diligence packs</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-heading">
              Avg. Clearance Score
            </span>
            <div className="rounded-xl bg-amber-50 p-2 text-amber-700">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-2 font-heading">
            91.4%
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Vetting readiness benchmark</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search deal rooms by venture title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-600"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-500 font-heading mr-1 shrink-0">Category:</span>
          {["All", "Clean Energy", "FinTech", "AgriTech", "SaaS"].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold font-heading whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#064e3b] text-white shadow-xs"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Deal Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCampaigns.map((deal) => {
          const target = Number(deal.targetAmount) || 1;
          const raised = Number(deal.raisedAmount) || 0;
          const percent = Math.min(Math.round((raised / target) * 100), 100);
          const categoryName = deal.category?.name || "Venture";
          const assessment = assessments[deal.slug];

          return (
            <div
              key={deal.id}
              className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:border-emerald-500/40 hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Cover Image */}
                <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                  <CampaignCoverImage
                    src={deal.bannerImage}
                    alt={deal.title}
                    categoryName={categoryName}
                    aspectClassName="h-44 w-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-70 pointer-events-none" />

                  {/* Badges Overlay */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
                    <span className="bg-[#064e3b] text-white text-[10px] font-bold font-heading px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      {categoryName}
                    </span>
                    <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-bold font-heading px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {deal.stage}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3 pointer-events-none">
                    <span className="bg-emerald-950/90 backdrop-blur-md text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                      <Lock className="w-3 h-3" />
                      Confidential Diligence
                    </span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-5 space-y-3">
                  <div>
                    <h3 className="font-heading font-extrabold text-base text-slate-900 group-hover:text-[#064e3b] transition-colors line-clamp-1">
                      {deal.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed font-body">
                      {deal.tagline || deal.pitchText}
                    </p>
                  </div>

                  {/* Diligence Clearance Tag */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-heading font-bold text-slate-500 text-[11px]">
                      Vetting Status:
                    </span>
                    <span
                      className={`font-heading font-bold text-[11px] px-2 py-0.5 rounded-md ${
                        assessment?.verdict === "INVESTOR_READY"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {assessment?.verdict ? assessment.verdict.replace("_", " ") : "READY FOR AUDIT"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress & CTA Action */}
              <div className="px-5 pb-5 pt-3 border-t border-slate-100 bg-slate-50/40 space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold font-heading text-slate-500">
                    <span>Funded {percent}%</span>
                    <span className="text-[#064e3b]">${raised.toLocaleString()} / ${target.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                <button
                  onClick={() => openDealRoom(deal)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#064e3b] hover:bg-[#043c2e] text-white text-xs font-bold font-heading py-2.5 rounded-xl transition shadow-xs cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Enter Diligence Room</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Deal Room Diligence Modal */}
      {activeDeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-100 max-h-[92vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100 gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold font-heading uppercase">
                  <Lock className="w-3 h-3" />
                  <span>Secure Diligence Room</span>
                </div>
                <h3 className="font-heading font-black text-xl text-slate-900">
                  {activeDeal.title}
                </h3>
                <p className="text-xs text-slate-500">
                  Target: ${Number(activeDeal.targetAmount).toLocaleString()} • Stage: {activeDeal.stage} • Sector: {activeDeal.category?.name}
                </p>
              </div>

              <button
                onClick={() => setActiveDeal(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg bg-slate-100 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2 overflow-x-auto">
              {[
                { key: "DOCS", label: "Data Room Documents" },
                { key: "CHECKLIST", label: "Diligence Checklist" },
                { key: "ASSESSMENT", label: "Score & Diligence Memo" },
                { key: "QA", label: "Founder Diligence Q&A" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold font-heading whitespace-nowrap transition cursor-pointer ${
                    activeTab === tab.key
                      ? "bg-[#064e3b] text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Documents */}
            {activeTab === "DOCS" && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 font-body">
                  Certified investor data room files uploaded by the startup leadership under mutual non-disclosure.
                </p>

                <div className="space-y-2.5">
                  {[
                    { title: `${activeDeal.title} - Series A Pitch Deck.pdf`, type: "PDF Pitch Presentation", size: "4.8 MB" },
                    { title: `${activeDeal.title} - 5-Year Financial Model & P&L.xlsx`, type: "Financial Model", size: "2.1 MB" },
                    { title: `${activeDeal.title} - Certified Cap Table & Share Register.pdf`, type: "Cap Table Audit", size: "1.4 MB" },
                    { title: `${activeDeal.title} - Certificate of Incorporation & Bylaws.pdf`, type: "Legal Entity Standing", size: "3.2 MB" },
                  ].map((doc, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-emerald-500/40 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-white p-2.5 border border-slate-200 text-emerald-800 shadow-2xs">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-800">{doc.title}</h4>
                          <p className="text-[11px] text-slate-500">{doc.type} • {doc.size}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => toast.success(`Viewing encrypted document: ${doc.title}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-emerald-600 rounded-xl text-xs font-bold text-slate-700 hover:text-emerald-800 transition cursor-pointer shadow-2xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 2: Diligence Checklist */}
            {activeTab === "CHECKLIST" && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 font-body">
                  Verify the startup's institutional readiness items before issuing your formal consultant diligence memo.
                </p>

                <div className="space-y-3">
                  {[
                    { key: "legal", label: "Corporate Legal Standing & Good Standing Certificate Verified" },
                    { key: "financial", label: "Bank Account Statements & Historical P&L Audit Complete" },
                    { key: "ip", label: "Proprietary IP, Software Copyrights, and Trademarks Fully Assigned" },
                    { key: "capTable", label: "Capitalization Table & Outstanding Convertible Debt Verified" },
                    { key: "esg", label: "ESG / Environmental Impact Framework Verified by Independent Standard" },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3 cursor-pointer hover:bg-slate-100/50 transition"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(checklistState[item.key])}
                        onChange={(e) => setChecklistState({ ...checklistState, [item.key]: e.target.checked })}
                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-xs font-medium text-slate-800">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 3: Diligence Memo & Scorecard */}
            {activeTab === "ASSESSMENT" && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-heading mb-1">
                      Readiness Score (0 - 100): <strong className="text-emerald-700 text-sm">{currentScore}/100</strong>
                    </label>
                    <input
                      type="range"
                      min="50"
                      max="100"
                      value={currentScore}
                      onChange={(e) => setCurrentScore(Number(e.target.value))}
                      className="w-full accent-emerald-700 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-heading mb-1">
                      Consultant Verdict
                    </label>
                    <select
                      value={currentVerdict}
                      onChange={(e) => setCurrentVerdict(e.target.value as any)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-emerald-600"
                    >
                      <option value="INVESTOR_READY">INVESTOR READY (High Confidence)</option>
                      <option value="FAVORABLE">FAVORABLE (Minor Conditions)</option>
                      <option value="NEUTRAL">NEUTRAL (Pending Clarification)</option>
                      <option value="ACTION_REQUIRED">ACTION REQUIRED (Needs Work)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-heading mb-1">
                    Consultant Diligence Memo &amp; Findings
                  </label>
                  <textarea
                    rows={4}
                    value={currentNotes}
                    onChange={(e) => setCurrentNotes(e.target.value)}
                    placeholder="Document your independent evaluation of the unit economics, defensibility, and potential deal risks..."
                    className="w-full text-xs border border-slate-200 rounded-xl p-3 text-slate-800 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            )}

            {/* Tab 4: Q&A */}
            {activeTab === "QA" && (
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full font-heading shrink-0">
                      You (Advisor)
                    </span>
                    <p className="text-xs text-slate-700 font-body">
                      Can you confirm the terms of the outstanding SAFE notes and their valuation cap triggers?
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5 pl-4 border-l-2 border-emerald-300">
                    <span className="bg-slate-200 text-slate-800 text-[10px] font-bold px-2 py-0.5 rounded-full font-heading shrink-0">
                      Founder
                    </span>
                    <p className="text-xs text-slate-700 font-body">
                      Yes, all previous SAFE notes convert at the upcoming Series A priced round at a $6.5M post-money cap. Documents are in folder #3.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Ask founder a diligence question..."
                    className="flex-1 text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600"
                  />
                  <button
                    onClick={() => toast.success("Diligence inquiry sent to founder.")}
                    className="bg-[#064e3b] text-white text-xs font-bold font-heading px-4 py-2 rounded-xl"
                  >
                    Send
                  </button>
                </div>
              </div>
            )}

            {/* Modal Footer Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <Link
                href={`/funds/${activeDeal.slug}`}
                target="_blank"
                className="text-xs font-bold font-heading text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1"
              >
                <span>View Public Pitch Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveDeal(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={handleSaveAssessment}
                  className="bg-[#064e3b] hover:bg-[#043c2e] text-white text-xs font-bold font-heading px-5 py-2.5 rounded-xl shadow-xs cursor-pointer"
                >
                  Save Assessment
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
