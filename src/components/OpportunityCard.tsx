import React from 'react';
import { Clock, Zap, Target, DollarSign, Check, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { Opportunity } from '../types';
import { AITeamBadge } from './AITeamBadge';

interface OpportunityCardProps {
  opportunity: Opportunity;
  onSelect: (opportunity: Opportunity) => void;
  isSelected?: boolean;
  isLoading?: boolean;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunity,
  onSelect,
  isSelected = false,
  isLoading = false,
}) => {
  const getProductTypeBadge = (type: string) => {
    switch (type) {
      case 'lead_magnet':
        return { label: 'Lead Magnet', bg: 'bg-amber-500/10 text-amber-300 border-amber-500/30' };
      case 'ebook_guide':
        return { label: 'Digital Guide / Ebook', bg: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' };
      case 'micro_service':
        return { label: 'Micro-Service Offer', bg: 'bg-purple-500/10 text-purple-300 border-purple-500/30' };
      default:
        return { label: 'Digital Product', bg: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30' };
    }
  };

  const typeInfo = getProductTypeBadge(opportunity.productType);

  return (
    <div
      id={`opp-card-${opportunity.id}`}
      className={`rounded-2xl border transition-all duration-200 flex flex-col justify-between p-5 relative overflow-hidden ${
        isSelected
          ? 'bg-slate-900/90 border-indigo-500 shadow-xl shadow-indigo-500/10 ring-1 ring-indigo-500'
          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
      }`}
    >
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${typeInfo.bg}`}>
            {typeInfo.label}
          </span>
          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                opportunity.difficulty === 'Easy'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              }`}
            >
              {opportunity.difficulty}
            </span>
            <span className="text-xs font-bold text-white bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-700">
              {opportunity.suggestedPrice}
            </span>
          </div>
        </div>

        {/* Product Title & Description */}
        <h3 className="text-base font-bold text-white tracking-tight leading-snug mb-1.5">
          {opportunity.productName}
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed mb-4">
          {opportunity.shortDescription}
        </p>

        {/* Specifications grid */}
        <div className="space-y-2.5 text-xs pt-3 border-t border-slate-800/80 mb-4">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block">Who Would Buy It</span>
            <p className="text-slate-200 mt-0.5">{opportunity.whoWouldBuyIt}</p>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-400 block">Problem It Solves</span>
            <p className="text-slate-200 mt-0.5">{opportunity.problemItSolves}</p>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-400 block">Why They Would Pay</span>
            <p className="text-slate-200 mt-0.5">{opportunity.whyTheyWouldPay}</p>
          </div>

          <div className="p-2.5 rounded-lg bg-indigo-950/30 border border-indigo-500/20 text-indigo-200">
            <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-indigo-400 flex items-center gap-1">
              <Target className="w-3 h-3" />
              First Validation Goal
            </span>
            <p className="text-xs text-white font-medium mt-1">{opportunity.firstValidationGoal}</p>
          </div>
        </div>

        {/* Meta pill metrics */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mb-5">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{opportunity.estimatedBuildTime}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono text-slate-300 font-medium">~{opportunity.estimatedWorkCredits} ⚡</span>
          </span>
        </div>
      </div>

      {/* CTA Button */}
      <button
        id={`btn-build-opp-${opportunity.id}`}
        type="button"
        disabled={isLoading}
        onClick={() => onSelect(opportunity)}
        className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white font-semibold text-xs tracking-wide transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 disabled:opacity-50"
      >
        <span>Build This</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};
