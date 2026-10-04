import React, { useState, useEffect } from 'react';
import { Loader2, Sparkles, CheckCircle2, Shield } from 'lucide-react';
import { AITeamBadge } from './AITeamBadge';
import { AITeamRole } from '../types';

interface LoadingGenerationStateProps {
  role: AITeamRole;
  title: string;
  subtitle?: string;
  steps?: string[];
}

const OPERATOR_TIPS = [
  'Tip: Great founders treat AI like high-performing junior associates—give clear objectives and constraints.',
  'Tip: The fastest way to validate an idea is a focused $9–$29 digital asset before building complex software.',
  'Tip: Specific target audiences buy 4x faster than generic "everyone" products.',
  'Tip: Good AI prompts define the audience, the deliverable format, and what NOT to do.',
];

export const LoadingGenerationState: React.FC<LoadingGenerationStateProps> = ({
  role,
  title,
  subtitle = 'Analyzing market demand and structuring your deliverable...',
  steps = [
    'Synthesizing customer angle',
    'Analyzing competitive positioning',
    'Generating high-converting asset structure',
    'Polishing action steps',
  ],
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setCurrentStepIndex((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1500);

    const tipInterval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % OPERATOR_TIPS.length);
    }, 3500);

    return () => {
      clearInterval(stepInterval);
      clearInterval(tipInterval);
    };
  }, [steps.length]);

  return (
    <div className="max-w-md mx-auto py-10 px-4 text-center space-y-6 text-slate-100">
      <div className="relative inline-flex items-center justify-center">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-center">
          <AITeamBadge role={role} size="md" />
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">{title}</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">{subtitle}</p>
      </div>

      {/* Steps checklist */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-left space-y-2.5">
        {steps.map((step, idx) => {
          const isDone = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          return (
            <div
              key={idx}
              className={`flex items-center gap-2.5 text-xs transition-opacity ${
                isCurrent
                  ? 'text-white font-semibold'
                  : isDone
                  ? 'text-slate-400'
                  : 'text-slate-600'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : isCurrent ? (
                <Loader2 className="w-4 h-4 text-indigo-400 animate-spin shrink-0" />
              ) : (
                <div className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />
              )}
              <span>{step}</span>
            </div>
          );
        })}
      </div>

      {/* Educational tip while waiting */}
      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs text-slate-400 italic">
        {OPERATOR_TIPS[tipIndex]}
      </div>
    </div>
  );
};
