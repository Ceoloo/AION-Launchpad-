import React, { useState, useEffect } from 'react';
import { Zap, AlertCircle, PlusCircle, History, X } from 'lucide-react';
import { getInitialCredits, getCreditHistory, grantCredits } from '../services/creditService';
import { trackEvent } from '../services/analytics';
import { CreditTransaction } from '../types';

interface WorkCreditBadgeProps {
  onOpenCreditsModal?: () => void;
}

export const WorkCreditBadge: React.FC<WorkCreditBadgeProps> = () => {
  const [credits, setCredits] = useState<number>(getInitialCredits());
  const [showModal, setShowModal] = useState(false);
  const [history, setHistory] = useState<CreditTransaction[]>([]);
  const [interestCaptured, setInterestCaptured] = useState(false);
  const [emailInput, setEmailInput] = useState('');

  useEffect(() => {
    const handleUpdate = (e: any) => {
      if (e.detail?.newBalance !== undefined) {
        setCredits(e.detail.newBalance);
      }
    };
    window.addEventListener('aion-credits-updated', handleUpdate);
    return () => window.removeEventListener('aion-credits-updated', handleUpdate);
  }, []);

  useEffect(() => {
    if (!showModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showModal]);

  const openCreditsModal = () => {
    setHistory(getCreditHistory());
    setShowModal(true);
    trackEvent('more_credits_clicked', { currentBalance: credits });
  };

  const handleCaptureInterest = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      trackEvent('credit_topup_waitlist_joined', { email: emailInput.trim(), currentBalance: credits });
      // Grant a bonus 20 credits for joining waitlist
      grantCredits(25, 'Early Builder Waitlist Bonus');
      setInterestCaptured(true);
    }
  };

  const isLow = credits < 15;

  return (
    <>
      <button
        id="btn-credit-badge"
        type="button"
        onClick={openCreditsModal}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
          isLow
            ? 'bg-amber-500/15 border border-amber-500/40 text-amber-300 animate-pulse'
            : 'bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 hover:border-indigo-400 hover:bg-indigo-900/40'
        }`}
        title="View Work Credits"
      >
        <Zap className="w-3.5 h-3.5 fill-current text-indigo-400" />
        <span>{credits}</span>
        <span className="text-[10px] opacity-75 font-normal">Credits</span>
      </button>

      {/* Credits Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm p-3 sm:p-4 flex min-h-full items-center justify-center animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div
            id="modal-credits"
            role="dialog"
            aria-modal="true"
            aria-labelledby="credits-modal-title"
            className="w-full max-w-md my-auto rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl relative text-slate-100 max-h-[min(90vh,680px)] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: Always visible, never cut off */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800/80 bg-slate-900 sticky top-0 z-10 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 shrink-0">
                  <Zap className="w-5 h-5 fill-indigo-400/20" />
                </div>
                <div>
                  <h3 id="credits-modal-title" className="text-base sm:text-lg font-bold text-white leading-tight">
                    Work Credits ⚡
                  </h3>
                  <p className="text-xs text-slate-400">Power for your AI workspace operations</p>
                </div>
              </div>
              <button
                id="btn-close-credits"
                type="button"
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0 ml-2"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
              {/* Current Balance card */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 font-medium">Available Balance</span>
                  <div className="text-3xl font-extrabold text-white mt-0.5 flex items-baseline gap-1.5">
                    <span>{credits}</span>
                    <span className="text-xs font-normal text-indigo-400">Credits</span>
                  </div>
                </div>
                {isLow && (
                  <div className="flex items-center gap-1.5 text-xs text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Running low</span>
                  </div>
                )}
              </div>

              {/* Typical Action Costs */}
              <div>
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Action Rates</span>
                <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                  <div className="p-2 rounded-lg bg-slate-950/40 border border-slate-800/80 flex justify-between">
                    <span className="text-slate-400">Goal Analysis</span>
                    <span className="font-mono font-medium text-slate-200">3 ⚡</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/40 border border-slate-800/80 flex justify-between">
                    <span className="text-slate-400">Opportunity R&D</span>
                    <span className="font-mono font-medium text-slate-200">5 ⚡</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/40 border border-slate-800/80 flex justify-between">
                    <span className="text-slate-400">Step Delegation</span>
                    <span className="font-mono font-medium text-slate-200">4 ⚡</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/40 border border-slate-800/80 flex justify-between">
                    <span className="text-slate-400">Full Product Build</span>
                    <span className="font-mono font-medium text-slate-200">15 ⚡</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/40 border border-slate-800/80 flex justify-between">
                    <span className="text-slate-400">Launch Kit Pack</span>
                    <span className="font-mono font-medium text-slate-200">8 ⚡</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/40 border border-slate-800/80 flex justify-between">
                    <span className="text-slate-400">Section Rewrite</span>
                    <span className="font-mono font-medium text-slate-200">3 ⚡</span>
                  </div>
                </div>
              </div>

              {/* Top-up Coming Soon & Waitlist Interest */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/40 to-slate-950 border border-indigo-500/20">
                <div className="flex items-center gap-2 mb-1.5">
                  <PlusCircle className="w-4 h-4 text-indigo-400" />
                  <h4 className="text-sm font-semibold text-white">Need More Work Credits?</h4>
                </div>
                <p className="text-xs text-slate-300 mb-3">
                  Paid credit packages are launching next week. Join the priority waitlist to claim 25 instant bonus credits.
                </p>

                {interestCaptured ? (
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium text-center">
                    ⚡ 25 Bonus Credits added to your account! You're on the list.
                  </div>
                ) : (
                  <form onSubmit={handleCaptureInterest} className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        id="input-credit-waitlist-email"
                        type="email"
                        required
                        placeholder="your.email@gmail.com"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        id="btn-submit-credit-waitlist"
                        type="submit"
                        className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs whitespace-nowrap transition-colors"
                      >
                        Claim +25 ⚡
                      </button>
                    </div>
                    <button
                      id="btn-get-more-credits-coming-soon"
                      type="button"
                      disabled
                      className="w-full py-2 px-3 rounded-lg bg-slate-800/80 text-slate-400 text-xs font-medium cursor-not-allowed border border-slate-700/50 flex items-center justify-center gap-1.5"
                    >
                      <span>Get More Credits — Coming Soon</span>
                    </button>
                  </form>
                )}
              </div>

              {/* History snippet */}
              {history.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2">
                    <History className="w-3.5 h-3.5" />
                    <span>Recent Activity</span>
                  </div>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1 text-xs">
                    {history.slice(0, 5).map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between py-1.5 px-2.5 rounded-lg bg-slate-950/30 border border-slate-800/50"
                      >
                        <span className="text-slate-300 truncate max-w-[200px]">{h.action}</span>
                        <span className={h.amount < 0 ? 'text-emerald-400 font-mono' : 'text-amber-400 font-mono'}>
                          {h.amount < 0 ? `+${Math.abs(h.amount)}` : `-${h.amount}`} ⚡
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Footer: Convenient quick dismiss */}
            <div className="p-3 sm:p-4 border-t border-slate-800/80 bg-slate-950/80 flex items-center justify-between shrink-0">
              <span className="text-[11px] text-slate-500 hidden sm:inline">
                Press ESC or click outside to dismiss
              </span>
              <button
                id="btn-close-credits-bottom"
                type="button"
                onClick={() => setShowModal(false)}
                className="w-full sm:w-auto px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
