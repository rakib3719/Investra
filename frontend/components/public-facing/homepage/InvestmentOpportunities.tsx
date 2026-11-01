"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, TrendingUp } from "lucide-react";
import { CampaignCoverImage } from "@/components/deals/CampaignCoverImage";
import { useCampaignsQuery } from "@/lib/campaigns/campaigns-hooks";
import { curatedFallbackCampaigns } from "@/lib/deals/compare-utils";
import type { Campaign } from "@/lib/campaigns/types";

export default function InvestmentOpportunities() {
  const { data: campaignsData, isLoading } = useCampaignsQuery({ limit: 4 });

  const funds: Campaign[] = useMemo(() => {
    const apiItems = campaignsData?.items || [];
    if (apiItems.length > 0) {
      return apiItems.slice(0, 4);
    }
    return curatedFallbackCampaigns.slice(0, 4);
  }, [campaignsData]);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-black text-2xl md:text-3xl text-[#064e3b] text-left">
          Investment Opportunities
        </h3>
        <Link
          href="/funds"
          className="text-xs font-bold font-heading text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1 group"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs animate-pulse flex flex-col justify-between"
            >
              <div className="h-40 w-full bg-slate-200" />
              <div className="p-5 space-y-4">
                <div className="space-y-2">
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 rounded w-full" />
                  <div className="h-3 bg-slate-200 rounded w-5/6" />
                </div>
                <div className="h-8 bg-slate-200 rounded-lg w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {funds.map((fund) => {
            const target = Number(fund.targetAmount) || 1;
            const raised = Number(fund.raisedAmount) || 0;
            const percent = Math.min(Math.round((raised / target) * 100), 100);
            const categoryName = fund.category?.name || "Startup";

            return (
              <div
                key={fund.id}
                className="bg-white border border-slate-100 hover:border-emerald-500/40 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
              >
                {/* Card Image with Fallback */}
                <Link
                  href={`/funds/${fund.slug}`}
                  className="block relative h-40 w-full overflow-hidden bg-slate-50"
                >
                  <CampaignCoverImage
                    src={fund.bannerImage}
                    alt={fund.title}
                    categoryName={categoryName}
                    aspectClassName="h-40 w-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 pointer-events-none" />

                  {/* Badges Overlay */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
                    <span className="bg-[#064e3b] text-white text-[10px] font-bold font-heading px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                      {categoryName}
                    </span>
                  </div>

                  {fund.projectedIrr && (
                    <div className="absolute top-3 right-3 pointer-events-none">
                      <span className="bg-emerald-950/85 backdrop-blur-xs text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                        <TrendingUp className="w-3 h-3" />
                        IRR {fund.projectedIrr}%
                      </span>
                    </div>
                  )}
                </Link>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h4 className="font-heading font-extrabold text-base text-[#064e3b] group-hover:text-emerald-700 transition-colors line-clamp-1">
                      <Link href={`/funds/${fund.slug}`}>{fund.title}</Link>
                    </h4>
                    <p className="text-xs text-slate-700 leading-relaxed font-body line-clamp-2">
                      {fund.tagline || fund.pitchText}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="text-[11px] font-semibold text-slate-500 font-heading">
                      <span>Funded {percent}%</span>
                    </div>

                    <Link
                      href={`/funds/${fund.slug}`}
                      className="bg-[#064e3b] hover:bg-[#043c2e] text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1.5 shrink-0"
                    >
                      <span>View Fund</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
