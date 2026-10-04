import React, { useState, useEffect } from 'react';
import { BookmarkCheck, X, Shield, ArrowRight } from 'lucide-react';
import { saveLead } from '../services/storage';
import { trackEvent } from '../services/analytics';
import { Project } from '../types';

interface LeadCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCaptured: (name: string, email: string) => void;
  project?: Project | null;
  allowDismiss?: boolean;
  headline?: string;
  copy?: string;
}

export const LeadCaptureModal: React.FC<LeadCaptureModalProps> = ({
  isOpen,
  onClose,
  onCaptured,
  project,
  allowDismiss = true,
  headline = 'Save Your Build',
  copy = "We'll save your mission so you don't lose your progress.",
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && allowDismiss) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, allowDismiss, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    setSubmitting(true);

    const leadData = {
      name: name.trim(),
      email: email.trim(),
      projectId: project?.id,
      projectSummary: project?.selectedOpportunity?.productName || project?.goal || '',
      metadata: {
        goal: project?.goal,
        skills: project?.skills,
        assets: project?.assets,
        timeframe: project?.timeframe,
        primaryGoal: project?.primaryGoal,
        selectedProduct: project?.selectedOpportunity?.productName,
        productType: project?.productType,
        missionProgress: project?.progress,
        creditUsage: project?.creditsUsed,
        status: project?.status,
        timestamp: new Date().toISOString(),
      },
    };

    saveLead(leadData);
    trackEvent('lead_captured', {
      name: name.trim(),
      email: email.trim(),
      projectId: project?.id,
    });

    setSubmitting(false);
    onCaptured(name.trim(), email.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm p-3 sm:p-4 flex min-h-full items-center justify-center animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget && allowDismiss) {
          onClose();
        }
      }}
    >
      <div
        id="modal-lead-capture"
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md my-auto rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-7 shadow-2xl relative text-slate-100 max-h-[min(92vh,680px)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {allowDismiss && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Dismiss"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-3 mb-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
            <BookmarkCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{headline}</h3>
            <p className="text-xs text-slate-400">{copy}</p>
          </div>
        </div>

        {project?.selectedOpportunity && (
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 my-4 text-xs">
            <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-400 font-semibold block">
              Active Build
            </span>
            <p className="text-white font-medium truncate mt-0.5">
              {project.selectedOpportunity.productName}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 my-4">
          <div>
            <label htmlFor="lead-name" className="block text-xs font-semibold text-slate-300 mb-1">
              First Name
            </label>
            <input
              id="lead-name"
              type="text"
              required
              placeholder="e.g. Jordan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="lead-email" className="block text-xs font-semibold text-slate-300 mb-1">
              Email Address
            </label>
            <input
              id="lead-email"
              type="email"
              required
              placeholder="jordan@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            id="btn-lead-submit"
            type="submit"
            disabled={submitting || !name.trim() || !email.trim()}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white font-bold text-xs tracking-wide transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 disabled:opacity-50 mt-4"
          >
            <span>Continue Building</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800/80">
          <div className="flex items-center gap-1.5">
            <Shield className="w-3 h-3 text-emerald-400" />
            <span>Zero spam. Direct access to your mission.</span>
          </div>
          {allowDismiss && (
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200 underline font-medium"
            >
              Skip for now
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
