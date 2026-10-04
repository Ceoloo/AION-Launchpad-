import React from 'react';
import { AlertCircle, RefreshCw, ArrowLeft, PlayCircle } from 'lucide-react';

interface ErrorRetryStateProps {
  error: string;
  onRetry: () => void;
  onGoBack?: () => void;
  onLoadDemo?: () => void;
}

export const ErrorRetryState: React.FC<ErrorRetryStateProps> = ({
  error,
  onRetry,
  onGoBack,
  onLoadDemo,
}) => {
  return (
    <div className="max-w-md mx-auto py-12 px-4 text-center space-y-5 text-slate-100">
      <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
        <AlertCircle className="w-7 h-7" />
      </div>

      <div className="space-y-1.5">
        <h3 className="text-lg font-bold text-white">Execution Interrupted</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
          {error || 'An unexpected issue occurred while synthesizing your project. You can retry immediately.'}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onRetry}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </button>

        {onGoBack && (
          <button
            type="button"
            onClick={onGoBack}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors flex items-center justify-center gap-2 border border-slate-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Go Back</span>
          </button>
        )}
      </div>

      {onLoadDemo && (
        <div className="pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onLoadDemo}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1.5"
          >
            <PlayCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>Or explore a fully pre-built sample project</span>
          </button>
        </div>
      )}
    </div>
  );
};
