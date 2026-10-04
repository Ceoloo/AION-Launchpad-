import React from 'react';
import { Award, Zap, CheckCircle } from 'lucide-react';
import { UserLevel } from '../types';

interface MissionProgressProps {
  progress: number;
  totalSteps: number;
  completedSteps: number;
  userLevel: UserLevel;
  xp: number;
  missionTitle?: string;
}

export const MissionProgress: React.FC<MissionProgressProps> = ({
  progress,
  totalSteps,
  completedSteps,
  userLevel,
  xp,
  missionTitle = 'Launch Your First Digital Product',
}) => {
  return (
    <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4.5 mb-6 text-slate-100 shadow-xl">
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-400 font-semibold block">
            Active Mission
          </span>
          <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
            {missionTitle}
          </h2>
        </div>

        {/* Level badge */}
        <div className="flex flex-col items-end shrink-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <Award className="w-3.5 h-3.5 text-indigo-400" />
            <span>{userLevel}</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400 mt-0.5">{xp} XP</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-medium">
            {completedSteps} of {totalSteps} milestones reached
          </span>
          <span className="font-mono font-bold text-indigo-400">{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden relative">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 transition-all duration-500 ease-out"
            style={{ width: `${Math.max(4, Math.min(100, progress))}%` }}
          />
        </div>
      </div>
    </div>
  );
};
