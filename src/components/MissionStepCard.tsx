import React, { useState } from 'react';
import { Play, Check, Loader2, Sparkles, UserCheck, Bot, RefreshCw, ChevronRight } from 'lucide-react';
import { MissionStep, StepExecutionMode } from '../types';
import { AITeamBadge } from './AITeamBadge';
import { CoachCard } from './CoachCard';
import { hasEnoughCredits } from '../services/creditService';

interface MissionStepCardProps {
  step: MissionStep;
  isActive: boolean;
  onExecute: (stepId: string, mode: StepExecutionMode, userPromptInput?: string) => Promise<void>;
  isExecuting: boolean;
  onJumpToProduct?: () => void;
}

export const MissionStepCard: React.FC<MissionStepCardProps> = ({
  step,
  isActive,
  onExecute,
  isExecuting,
  onJumpToProduct,
}) => {
  const [selectedMode, setSelectedMode] = useState<StepExecutionMode>('for_me');
  const [userCustomNote, setUserCustomNote] = useState('');
  const [showInputBox, setShowInputBox] = useState(false);

  const canAfford = hasEnoughCredits(step.creditsRequired);

  const handleStart = () => {
    onExecute(step.id, selectedMode, userCustomNote.trim() || undefined);
  };

  const getStatusBadge = () => {
    switch (step.status) {
      case 'complete':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            <Check className="w-3 h-3" />
            <span>Complete</span>
          </span>
        );
      case 'working':
        return (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-400 bg-sky-500/10 px-2.5 py-0.5 rounded-full border border-sky-500/20 animate-pulse">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>Working</span>
          </span>
        );
      case 'needs_review':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
            <span>Needs Review</span>
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-medium text-slate-400 bg-slate-800/60 px-2 py-0.5 rounded-full border border-slate-700/50">
            Not Started
          </span>
        );
    }
  };

  return (
    <div
      id={`mission-step-${step.id}`}
      className={`rounded-2xl border transition-all duration-200 p-4.5 sm:p-5 ${
        step.status === 'complete'
          ? 'bg-slate-900/40 border-slate-800/90'
          : isActive
          ? 'bg-slate-900/95 border-indigo-500/60 shadow-xl shadow-indigo-500/5'
          : 'bg-slate-900/30 border-slate-800/60 opacity-90'
      }`}
    >
      {/* Header: Step order, title, role, status */}
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex items-start gap-2.5">
          <span className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
            {step.order}
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight leading-snug">
              {step.title}
            </h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">{step.description}</p>
          </div>
        </div>
        <div className="shrink-0">{getStatusBadge()}</div>
      </div>

      {/* Role & Credits strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-800/80 mb-3 text-xs">
        <div className="flex items-center gap-2">
          <AITeamBadge role={step.role} size="sm" />
          <span className="text-slate-400 text-[11px]">leads this step</span>
        </div>
        <div className="font-mono text-[11px] text-slate-400 flex items-center gap-1">
          <span>Cost:</span>
          <span className="text-amber-400 font-semibold">{step.creditsRequired} ⚡</span>
        </div>
      </div>

      {/* Execution Options if not complete */}
      {step.status !== 'complete' && (
        <div className="mt-3 space-y-3 pt-3 border-t border-slate-800/80">
          {/* Mode Selector */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedMode('for_me');
                setShowInputBox(false);
              }}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                selectedMode === 'for_me'
                  ? 'bg-indigo-600/15 border-indigo-500/50 text-white'
                  : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300 mb-0.5">
                <Bot className="w-3.5 h-3.5" />
                <span>Do It For Me</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">
                AI synthesizes from your project context automatically.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedMode('with_me');
                setShowInputBox(true);
              }}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                selectedMode === 'with_me'
                  ? 'bg-indigo-600/15 border-indigo-500/50 text-white'
                  : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-300 mb-0.5">
                <UserCheck className="w-3.5 h-3.5" />
                <span>Do It With Me</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">
                Give targeted instructions or nuances for tailored output.
              </p>
            </button>
          </div>

          {/* Optional User Custom Note */}
          {showInputBox && (
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
              <label htmlFor={`input-note-${step.id}`} className="text-[11px] font-medium text-slate-300 block">
                Any specific angle, target sub-niche, or constraint to include? (Optional)
              </label>
              <input
                id={`input-note-${step.id}`}
                type="text"
                value={userCustomNote}
                onChange={(e) => setUserCustomNote(e.target.value)}
                placeholder="e.g. Focus on complete college beginners with zero kitchen tools"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {/* Action Button */}
          <button
            id={`btn-execute-step-${step.id}`}
            type="button"
            disabled={isExecuting || !canAfford}
            onClick={handleStart}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white font-semibold text-xs tracking-wide transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 disabled:opacity-50"
          >
            {isExecuting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{step.role} is executing ({step.creditsRequired} ⚡)...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>
                  Execute Step with {step.role} ({step.creditsRequired} ⚡)
                </span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Completed State Deliverable & Coach Moment */}
      {step.status === 'complete' && (
        <div className="mt-3 space-y-3 pt-3 border-t border-slate-800/70">
          {step.outputSummary && (
            <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/80">
              <span className="text-[11px] font-semibold text-indigo-400 block mb-1">
                Step Deliverable Summary
              </span>
              <p className="text-xs text-slate-200 leading-relaxed">{step.outputSummary}</p>
            </div>
          )}

          {/* Educational Coach Moment */}
          {step.coachMoment && <CoachCard coachMoment={step.coachMoment} stepTitle={step.title} />}

          {/* Quick jump to product if this is step 5 */}
          {step.order >= 5 && onJumpToProduct && (
            <button
              type="button"
              onClick={onJumpToProduct}
              className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium py-1"
            >
              <span>View generated asset in Product Workspace</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
