import React from 'react';
import { ArrowRight, Sparkles, Zap, Shield, CheckCircle, Flame, Users, Layers, PlayCircle } from 'lucide-react';
import { AITeamBadge } from './AITeamBadge';
import { AITeamRole } from '../types';

interface LandingHeroProps {
  onStart: () => void;
  onLoadDemo: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({ onStart, onLoadDemo }) => {
  const roles: AITeamRole[] = ['Researcher', 'Strategist', 'Builder', 'Marketer', 'Operator'];

  return (
    <div className="space-y-16 py-4 text-slate-100">
      {/* Hero Section */}
      <div className="text-center max-w-2xl mx-auto space-y-6 pt-4 sm:pt-8 px-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold tracking-wide shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Stop Chatting. Start Launching.</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
          Stop using AI <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-violet-400 bg-clip-text text-transparent">
            like a chatbot.
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
          Use it like a team. Turn your skills, ideas, and goals into digital products you can actually launch.
        </p>

        {/* Primary CTA */}
        <div className="pt-2 space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
            <button
              id="btn-landing-primary-cta"
              type="button"
              onClick={onStart}
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white font-bold text-sm sm:text-base tracking-wide transition-all shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2.5"
            >
              <span>Build Something With AI</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              id="btn-preview-demo-cta"
              type="button"
              onClick={onLoadDemo}
              className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 font-semibold text-xs sm:text-sm border border-slate-700/80 transition-all flex items-center justify-center gap-2"
            >
              <PlayCircle className="w-4 h-4 text-emerald-400" />
              <span>Preview Sample Build</span>
            </button>
          </div>

          <p className="text-xs text-slate-400">
            No experience required. Start free with <span className="text-amber-400 font-mono font-medium">100 Work Credits ⚡</span>.
          </p>
        </div>

        <p className="text-xs text-slate-400 italic pt-1">
          Tell AION what you're working with. We'll help turn it into something you can launch.
        </p>
      </div>

      {/* Visual Flow Section: Idea -> Research -> Product -> Launch */}
      <div className="max-w-3xl mx-auto px-2">
        <div className="text-center mb-6">
          <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-400 font-semibold">
            The 4-Stage Execution Loop
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-white mt-1">From Vague Idea to Sellable Asset</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-center relative">
            <span className="text-xs font-mono font-bold text-indigo-400 block mb-1">01</span>
            <strong className="text-sm font-bold text-white block">Idea Intake</strong>
            <p className="text-[11px] text-slate-400 mt-1 leading-snug">
              What are you good at? What do you want to monetize?
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-center relative">
            <span className="text-xs font-mono font-bold text-sky-400 block mb-1">02</span>
            <strong className="text-sm font-bold text-white block">AI Research</strong>
            <p className="text-[11px] text-slate-400 mt-1 leading-snug">
              Validate demand, problem triggers, and 3 viable products.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-center relative">
            <span className="text-xs font-mono font-bold text-emerald-400 block mb-1">03</span>
            <strong className="text-sm font-bold text-white block">Asset Build</strong>
            <p className="text-[11px] text-slate-400 mt-1 leading-snug">
              Delegate frameworks, sections, checklists & guides.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-center relative">
            <span className="text-xs font-mono font-bold text-violet-400 block mb-1">04</span>
            <strong className="text-sm font-bold text-white block">Launch Kit</strong>
            <p className="text-[11px] text-slate-400 mt-1 leading-snug">
              Landing page copy, TikTok hooks, DM pitch & checkout.
            </p>
          </div>
        </div>
      </div>

      {/* Meet Your AI Team Section */}
      <div className="max-w-3xl mx-auto px-2">
        <div className="text-center mb-6">
          <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-400 font-semibold">
            Conceptual Delegation Architecture
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">Meet Your AI Team</h2>
          <p className="text-xs text-slate-400 mt-1">
            One unified orchestration engine presented through specialized roles.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {roles.map((role) => (
            <AITeamBadge key={role} role={role} showDescription />
          ))}
          {/* Sixth card showing the User */}
          <div className="p-4 rounded-xl border bg-indigo-950/20 border-indigo-500/30 flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-300 shrink-0 border border-indigo-500/30">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-indigo-300">You (The Boss)</span>
                <span className="text-[10px] uppercase font-mono tracking-wider px-1.5 py-0.5 rounded bg-white/5 text-slate-400">Founder</span>
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Directs goals, approves outputs, and holds the vision.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Brand copy pillar quote */}
      <div className="max-w-xl mx-auto text-center px-4 py-6 border-y border-slate-800/80 space-y-2">
        <p className="text-sm sm:text-base font-semibold text-slate-200">
          "Don’t just ask AI. Delegate to it."
        </p>
        <p className="text-xs text-slate-400">
          From “I have an idea” to “I launched it.”
        </p>
      </div>

      {/* Final Section */}
      <div className="rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-5 shadow-2xl relative overflow-hidden">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-xs font-semibold border border-indigo-500/20">
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span>Launch Ready Tonight</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          You don’t need another AI tutorial.
        </h2>

        <p className="text-base sm:text-lg text-slate-300 font-medium max-w-md mx-auto">
          You need to build something.
        </p>

        <div className="pt-2">
          <button
            id="btn-landing-final-cta"
            type="button"
            onClick={onStart}
            className="px-8 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white font-bold text-sm tracking-wide transition-all shadow-xl shadow-indigo-600/30 inline-flex items-center gap-2"
          >
            <span>Start My First Mission</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-xs text-slate-400 mt-3">
            100 free Work Credits. No experience required.
          </p>
        </div>
      </div>
    </div>
  );
};
