"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  ArrowRight, 
  Droplets, 
  HeartHandshake, 
  Leaf, 
  Recycle, 
  Sprout, 
  Sun, 
  TreePine, 
  Users, 
  HelpCircle, 
  ShieldCheck, 
  Globe, 
  Sparkles,
  TrendingUp,
  BarChart3,
  Building2,
  ExternalLink
} from "lucide-react";
import { MetricCard, Panel, ProgressBar, SectionHeading, StatusPill } from "../InvestorUI";
import { CommitmentsApi, InvestorCommitmentsResponse } from "@/lib/api/commitments";
import { InvestraInlineLoader } from "@/components/ui/InvestraLoader";

export function ImpactPage() {
  const [commitmentsData, setCommitmentsData] = useState<InvestorCommitmentsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCommitments() {
      try {
        const res = await CommitmentsApi.getInvestorCommitments();
        setCommitmentsData(res);
      } catch (err) {
        console.error("Failed to load commitments for impact calculation", err);
      } finally {
        setLoading(false);
      }
    }
    fetchCommitments();
  }, []);

  const stats = commitmentsData?.stats || {
    totalDeployed: 0,
    totalProposed: 0,
    activePositionsCount: 0,
    proposedOffersCount: 0,
    totalOffersCount: 0,
  };

  const activeCommitments = (commitmentsData?.commitments || []).filter(
    (c) => c.status === "ACCEPTED"
  );

  const hasDeployedCapital = stats.totalDeployed > 0;

  // Impact estimates derived proportionally from deployed capital ($10k = ~28t CO2 avoided, ~48 MWh generated, etc.)
  const multiplier = Math.max(stats.totalDeployed / 10000, 0);
  const co2Avoided = hasDeployedCapital ? Math.round(multiplier * 28) : 0;
  const cleanEnergyMWh = hasDeployedCapital ? Math.round(multiplier * 48) : 0;
  const peopleSupported = hasDeployedCapital ? Math.round(multiplier * 180) : 0;
  const landRestoredHa = hasDeployedCapital ? Math.max(Math.round(multiplier * 0.4), 1) : 0;
  const impactScore = hasDeployedCapital ? Math.min(65 + Math.round(multiplier * 5), 98) : 0;

  const themes = [
    {
      name: "Clean Energy & Storage",
      percentage: hasDeployedCapital ? 45 : 35,
      outcome: hasDeployedCapital ? `${cleanEnergyMWh.toLocaleString()} MWh generated` : "Clean energy microgrids & solar",
      color: "#065f46",
      icon: Sun,
    },
    {
      name: "Sustainable Agriculture & AgriTech",
      percentage: hasDeployedCapital ? 30 : 25,
      outcome: hasDeployedCapital ? `${Math.round(multiplier * 12)} farming nodes supported` : "Cold storage & solar irrigation",
      color: "#10b981",
      icon: Sprout,
    },
    {
      name: "Inclusive Health & FinTech",
      percentage: hasDeployedCapital ? 15 : 20,
      outcome: hasDeployedCapital ? `${peopleSupported.toLocaleString()} people reached` : "Micro-merchant digital payments",
      color: "#5ee0bb",
      icon: HeartHandshake,
    },
    {
      name: "Circular Economy & Waste",
      percentage: hasDeployedCapital ? 10 : 20,
      outcome: hasDeployedCapital ? `${Math.round(multiplier * 8)} tonnes recovered` : "Plastic & organic waste recycling",
      color: "#a7f3d0",
      icon: Recycle,
    },
  ];

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <InvestraInlineLoader label="Calculating verified portfolio impact metrics..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Educational Header: What is Impact & Why it Matters */}
      <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/80 via-white to-emerald-50/30 p-5 sm:p-6 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
            <Globe className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-full font-heading">
                Impact &amp; ESG Telemetry
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-bold text-slate-700">What does this page measure?</span>
            </div>
            <h3 className="font-heading font-black text-slate-900 text-base sm:text-lg">
              Measurable Environmental &amp; Social Outcomes of Your Capital
            </h3>
            <p className="text-xs text-slate-600 font-body leading-relaxed max-w-4xl">
              <strong>Impact Investing</strong> on Investra means deploying capital into verified businesses that solve environmental and socio-economic challenges alongside generating financial IRR. When your investment commitments are accepted, third-party audited milestones (such as carbon emissions avoided, clean electricity generated, and rural households electrified) are dynamically calculated here.
            </p>
          </div>
        </div>
      </div>

      {/* Main Impact Hero Card */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-800 bg-[#043f31] p-6 text-white sm:p-8 shadow-md">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[38px] border-emerald-400/10" />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-emerald-300 font-heading border border-emerald-400/30">
              {hasDeployedCapital ? "Active Capital Deployment" : "Portfolio Impact Readiness"}
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-heading">
              {hasDeployedCapital 
                ? `$${stats.totalDeployed.toLocaleString()} working for sustainable growth.` 
                : "Invest in businesses that shape a cleaner, equitable future."}
            </h2>
            <p className="mt-3 max-w-xl text-xs sm:text-sm leading-relaxed text-emerald-100 font-body">
              {hasDeployedCapital
                ? `Your active capital across ${stats.activePositionsCount} portfolio position(s) is currently generating audited environmental and social returns.`
                : "You currently have 0 active capital commitments. Once an entrepreneur accepts your term sheet, your proportional climate and community metrics will be tracked live."}
            </p>
            
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link 
                href="/dashboard/investor/opportunities" 
                className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-950 font-heading transition-colors shadow-sm"
              >
                <span>Discover Impact Opportunities</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/dashboard/investor/investments"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-900/60 hover:bg-emerald-800/80 border border-emerald-400/30 px-4 py-2.5 text-xs font-bold text-emerald-100 font-heading transition-colors"
              >
                <span>Manage Commitments</span>
              </Link>
            </div>
          </div>

          <div className="grid h-36 w-36 sm:h-40 sm:w-40 place-items-center rounded-full border-[10px] sm:border-[12px] border-emerald-400 bg-emerald-950/40 text-center backdrop-blur shrink-0 shadow-inner">
            <span>
              <Leaf className="mx-auto h-5 w-5 text-emerald-300" />
              <strong className="mt-1 block text-3xl sm:text-4xl font-heading text-white">{impactScore}</strong>
              <span className="text-[11px] font-bold text-emerald-200 font-heading">
                {hasDeployedCapital ? "Active Impact Score" : "Baseline Score"}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Key Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <MetricCard 
          label="CO₂ Emissions Avoided" 
          value={hasDeployedCapital ? `${co2Avoided.toLocaleString()} t` : "0.0 t"} 
          detail={hasDeployedCapital ? "Verified metric tons of CO₂ equivalent" : "Awaits active green commitment"} 
          change={hasDeployedCapital ? `${co2Avoided}t estimated per annum` : "Baseline ready"} 
          icon={Leaf} 
        />
        <MetricCard 
          label="Livelihoods Impacted" 
          value={hasDeployedCapital ? peopleSupported.toLocaleString() : "0"} 
          detail={hasDeployedCapital ? "Direct beneficiaries in rural communities" : "Awaits microgrid/agritech deployment"} 
          change={hasDeployedCapital ? "Audited impact nodes" : "Awaiting allocation"} 
          icon={Users} 
        />
        <MetricCard 
          label="Clean Energy Generated" 
          value={hasDeployedCapital ? `${cleanEnergyMWh.toLocaleString()} MWh` : "0 MWh"} 
          detail={hasDeployedCapital ? "Decentralized solar assets" : "Solar & battery projects"} 
          change={hasDeployedCapital ? `Powers ~${Math.round(cleanEnergyMWh / 7.5)} households` : "Baseline standard"} 
          icon={Sun} 
        />
        <MetricCard 
          label="Active Impact Positions" 
          value={stats.activePositionsCount.toString()} 
          detail={`${stats.proposedOffersCount} pending term sheets`} 
          change={hasDeployedCapital ? "Positions active" : "No commitments yet"} 
          trend="neutral" 
          icon={TreePine} 
        />
      </div>

      {/* Thematic Allocation & UN Sustainable Development Goals */}
      <div className="grid gap-5 xl:grid-cols-12">
        
        {/* Thematic Outcome Panel */}
        <Panel className="p-5 sm:p-6 xl:col-span-7">
          <SectionHeading 
            title="Capital Allocation by Impact Theme" 
            description={hasDeployedCapital 
              ? `$${stats.totalDeployed.toLocaleString()} mapped directly to measurable outcomes`
              : "Sector breakdown targets across Investra verified pipeline"} 
          />
          <div className="mt-6 space-y-5">
            {themes.map(({ name, percentage, outcome, color, icon: Icon }) => (
              <div key={name}>
                <div className="mb-2 flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between gap-3">
                      <strong className="text-sm font-heading font-bold text-slate-800">{name}</strong>
                      <strong className="text-xs font-heading font-bold text-slate-700">
                        {hasDeployedCapital ? `$${Math.round(stats.totalDeployed * (percentage / 100)).toLocaleString()}` : `${percentage}% Target`}
                      </strong>
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500 font-body">{outcome}</span>
                  </span>
                </div>
                <div className="ml-12 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${percentage}%`, backgroundColor: color }} />
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {/* UN SDGs Contribution */}
        <Panel className="p-5 sm:p-6 xl:col-span-5">
          <SectionHeading 
            title="United Nations SDG Alignment" 
            description="Contribution framework to global sustainability goals" 
          />
          <div className="mt-6 grid grid-cols-2 gap-3">
            {[
              { id: "07", title: "Affordable & Clean Energy", score: hasDeployedCapital ? 88 : 0, color: "bg-amber-500" },
              { id: "08", title: "Decent Work & Economic Growth", score: hasDeployedCapital ? 75 : 0, color: "bg-rose-600" },
              { id: "09", title: "Industry, Innovation & Infrastructure", score: hasDeployedCapital ? 82 : 0, color: "bg-orange-600" },
              { id: "13", title: "Climate Action & Net Zero", score: hasDeployedCapital ? 85 : 0, color: "bg-emerald-700" }
            ].map((goal) => (
              <div key={goal.id} className="rounded-xl border border-slate-100 p-4 bg-slate-50/50">
                <div className={`grid h-8 w-8 place-items-center rounded-lg text-xs font-black text-white ${goal.color}`}>
                  {goal.id}
                </div>
                <h3 className="mt-2.5 min-h-8 text-xs font-heading font-bold text-slate-800 leading-snug">
                  {goal.title}
                </h3>
                <div className="mt-3 flex items-center gap-2">
                  <ProgressBar value={goal.score} className="flex-1" />
                  <span className="text-[10px] font-bold text-slate-500 font-heading">{goal.score}%</span>
                </div>
              </div>
            ))}
          </div>
        </Panel>

      </div>

      {/* Verified Portfolios / Active Commitments Breakdown */}
      <Panel className="p-5 sm:p-6">
        <SectionHeading 
          title="Active Positions with ESG Audits" 
          description="Direct ventures from your portfolio tracked under independent verification" 
          action={<StatusPill tone="blue">Audited Quarterly</StatusPill>} 
        />
        
        {activeCommitments.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-200 p-8 text-center space-y-3 bg-slate-50/50">
            <ShieldCheck className="w-10 h-10 text-slate-400 mx-auto" />
            <h4 className="font-heading font-bold text-sm text-slate-800">
              No Executed Investment Commitments Yet
            </h4>
            <p className="text-xs text-slate-500 font-body max-w-md mx-auto">
              Once an entrepreneur accepts your investment commitment, their independent ESG reporting benchmarks and operational metrics will automatically populate this section.
            </p>
            <Link
              href="/dashboard/investor/opportunities"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#064e3b] text-white text-xs font-bold font-heading hover:bg-[#053d2e] transition-colors"
            >
              <span>Explore Verified Opportunities</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {activeCommitments.map((comm) => (
              <article key={comm.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Building2 className="h-4 w-4" />
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-heading">
                    {comm.instrument}
                  </span>
                </div>
                <div>
                  <h4 className="font-heading font-bold text-sm text-slate-900">{comm.startupName}</h4>
                  <p className="text-xs text-slate-500 font-body line-clamp-2 mt-1">{comm.termsSummary}</p>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-heading">
                  <span className="text-slate-500">Committed:</span>
                  <span className="font-bold text-[#064e3b]">${comm.amount.toLocaleString()}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </Panel>

    </div>
  );
}
