import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Lightbulb, Zap, HelpCircle } from 'lucide-react';
import { QuickSelect } from './QuickSelect';
import { UserGoalIntake } from '../types';

interface GoalInputProps {
  onSubmit: (intake: UserGoalIntake) => void;
  isLoading: boolean;
}

const ROTATING_PLACEHOLDERS = [
  '“I want to make my first $100 online.”',
  '“I know a lot about fitness and want to monetize it.”',
  '“I have 10K followers but no product.”',
  '“I want to start an AI service.”',
  '“I want to create something I can sell tonight.”',
];

const SKILL_OPTIONS = [
  'Content',
  'Fitness',
  'Fashion',
  'Gaming',
  'Tech',
  'AI',
  'Sales',
  'Music',
  'Finance',
  'School',
  'Design',
  'Other',
];

const ASSET_OPTIONS = [
  'Social audience',
  'Knowledge',
  'Skill',
  'Existing business',
  'Nothing yet',
];

const TIMEFRAME_OPTIONS = ['Tonight', 'This week', 'This month'];

const GOAL_OPTIONS = [
  'Make money',
  'Generate leads',
  'Grow audience',
  'Learn AI',
  'Start a business',
];

export const GoalInput: React.FC<GoalInputProps> = ({ onSubmit, isLoading }) => {
  const [goalText, setGoalText] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['Content']);
  const [selectedAssets, setSelectedAssets] = useState<string[]>(['Knowledge']);
  const [timeframe, setTimeframe] = useState<string>('This week');
  const [primaryGoal, setPrimaryGoal] = useState<string>('Make money');

  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % ROTATING_PLACEHOLDERS.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  const handleSkillToggle = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleAssetToggle = (asset: string) => {
    if (asset === 'Nothing yet') {
      setSelectedAssets(['Nothing yet']);
      return;
    }
    setSelectedAssets((prev) => {
      const filtered = prev.filter((a) => a !== 'Nothing yet');
      return filtered.includes(asset) ? filtered.filter((a) => a !== asset) : [...filtered, asset];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalGoal = goalText.trim() || ROTATING_PLACEHOLDERS[placeholderIndex].replace(/[“”"]/g, '');
    onSubmit({
      goal: finalGoal,
      skills: selectedSkills.length > 0 ? selectedSkills : ['General skills'],
      assets: selectedAssets.length > 0 ? selectedAssets : ['Knowledge'],
      timeframe,
      primaryGoal,
    });
  };

  return (
    <form
      id="form-goal-intake"
      onSubmit={handleSubmit}
      className="max-w-2xl mx-auto space-y-7 py-4 text-slate-100"
    >
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Stage 1: Intake & Opportunity Engine</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          What are you trying to make happen?
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Be as vague or as specific as you like. AION's Researcher will analyze your angle.
        </p>
      </div>

      {/* Large conversational input */}
      <div className="relative rounded-2xl bg-slate-900 border border-slate-700/80 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 shadow-xl transition-all">
        <textarea
          id="input-goal-textarea"
          rows={4}
          value={goalText}
          onChange={(e) => setGoalText(e.target.value)}
          placeholder={`e.g. ${ROTATING_PLACEHOLDERS[placeholderIndex]}`}
          className="w-full bg-transparent p-4 sm:p-5 text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none resize-none leading-relaxed"
        />

        {/* Quick placeholder click-to-fill */}
        <div className="px-4 pb-3 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-2.5">
          <span className="text-[11px] flex items-center gap-1 text-slate-400">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            <span>Example prompt:</span>
          </span>
          <button
            type="button"
            onClick={() => setGoalText(ROTATING_PLACEHOLDERS[placeholderIndex].replace(/[“”"]/g, ''))}
            className="text-[11px] text-indigo-400 hover:text-indigo-300 truncate max-w-[280px] text-right font-medium"
          >
            Use this example →
          </button>
        </div>
      </div>

      {/* 4 Lightweight Optional Selectors */}
      <div className="space-y-5 rounded-2xl bg-slate-900/60 border border-slate-800 p-5 sm:p-6">
        <QuickSelect
          label="What are you good at? (Pick 1 or more)"
          options={SKILL_OPTIONS}
          selected={selectedSkills}
          onChange={handleSkillToggle}
          multiple
        />

        <QuickSelect
          label="What do you already have?"
          options={ASSET_OPTIONS}
          selected={selectedAssets}
          onChange={handleAssetToggle}
          multiple
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <QuickSelect
            label="How quickly do you want to launch?"
            options={TIMEFRAME_OPTIONS}
            selected={timeframe}
            onChange={(val) => setTimeframe(val)}
          />

          <QuickSelect
            label="Main goal"
            options={GOAL_OPTIONS}
            selected={primaryGoal}
            onChange={(val) => setPrimaryGoal(val)}
          />
        </div>
      </div>

      {/* CTA Button */}
      <div className="space-y-2">
        <button
          id="btn-find-opportunity"
          type="submit"
          disabled={isLoading}
          className="w-full py-4 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white font-bold text-sm sm:text-base tracking-wide transition-all shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2.5 disabled:opacity-50"
        >
          <span>Find My Opportunity</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>Uses 5 Work Credits for AI Opportunity Research</span>
        </div>
      </div>
    </form>
  );
};
