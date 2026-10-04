import React, { useState } from 'react';
import { Sparkles, ChevronDown, ChevronUp, CheckCircle2, Lightbulb, Code2 } from 'lucide-react';
import { AICoachMoment } from '../types';
import { trackEvent } from '../services/analytics';

interface CoachCardProps {
  coachMoment: AICoachMoment;
  stepTitle?: string;
  defaultExpanded?: boolean;
}

export const CoachCard: React.FC<CoachCardProps> = ({
  coachMoment,
  stepTitle,
  defaultExpanded = false,
}) => {
  const [showPromptStrategy, setShowPromptStrategy] = useState(defaultExpanded);

  const toggleStrategy = () => {
    const nextState = !showPromptStrategy;
    setShowPromptStrategy(nextState);
    if (nextState) {
      trackEvent('coach_prompt_strategy_viewed', { skillTitle: coachMoment.skillTitle });
    }
  };

  return (
    <div
      id={`coach-card-${coachMoment.skillTitle.toLowerCase().replace(/\s+/g, '-')}`}
      className="rounded-xl border border-indigo-500/25 bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 p-4.5 text-slate-100 shadow-md relative overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-400 font-semibold block">
              AI Skill Learned
            </span>
            <h4 className="text-sm font-bold text-white tracking-tight">{coachMoment.skillTitle}</h4>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed mb-3">
        {coachMoment.whyItMatters}
      </p>

      {/* Operator Rules */}
      {coachMoment.goodOperatorsRule && coachMoment.goodOperatorsRule.length > 0 && (
        <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 mb-3 space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            What Great AI Operators Do:
          </span>
          <ul className="space-y-1 text-xs text-slate-300">
            {coachMoment.goodOperatorsRule.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Show How AI Did It Accordion */}
      <button
        id={`btn-toggle-prompt-${coachMoment.skillTitle.toLowerCase().replace(/\s+/g, '-')}`}
        type="button"
        onClick={toggleStrategy}
        className="w-full py-2 px-3 rounded-lg bg-indigo-950/50 hover:bg-indigo-900/60 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center justify-between transition-colors"
      >
        <span className="flex items-center gap-1.5">
          <Code2 className="w-3.5 h-3.5 text-indigo-400" />
          <span>{showPromptStrategy ? 'Hide Prompt Delegation Strategy' : 'Show How AI Did It'}</span>
        </span>
        {showPromptStrategy ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {showPromptStrategy && (
        <div className="mt-3 p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2.5 animate-in fade-in duration-200">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block mb-1">
              Delegation Blueprint:
            </span>
            <div className="font-mono text-[11px] text-indigo-200 bg-black/50 p-2.5 rounded border border-slate-800 overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {coachMoment.promptSnippet}
            </div>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">
              Why this instruction structure works:
            </span>
            <p className="text-xs text-slate-300 leading-relaxed">
              {coachMoment.promptExplanation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
