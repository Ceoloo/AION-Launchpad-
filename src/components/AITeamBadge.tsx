import React from 'react';
import { Search, Compass, Hammer, Megaphone, Terminal } from 'lucide-react';
import { AITeamRole } from '../types';

interface AITeamBadgeProps {
  role: AITeamRole;
  size?: 'sm' | 'md' | 'lg';
  showDescription?: boolean;
}

const ROLE_CONFIG: Record<AITeamRole, { label: string; icon: React.ElementType; color: string; bg: string; border: string; desc: string }> = {
  Researcher: {
    label: 'Researcher',
    icon: Search,
    color: 'text-sky-400',
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/30',
    desc: 'Finds opportunities and validates buyer demand.',
  },
  Strategist: {
    label: 'Strategist',
    icon: Compass,
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/30',
    desc: 'Turns raw ideas into high-converting offers.',
  },
  Builder: {
    label: 'Builder',
    icon: Hammer,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    desc: 'Creates the actual tangible product.',
  },
  Marketer: {
    label: 'Marketer',
    icon: Megaphone,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    desc: 'Creates launch messaging, captions & video hooks.',
  },
  Operator: {
    label: 'Operator',
    icon: Terminal,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    desc: 'Maintains momentum, distribution & checklists.',
  },
};

export const AITeamBadge: React.FC<AITeamBadgeProps> = ({ role, size = 'md', showDescription = false }) => {
  const config = ROLE_CONFIG[role] || ROLE_CONFIG.Researcher;
  const Icon = config.icon;

  if (showDescription) {
    return (
      <div className={`p-4 rounded-xl border ${config.bg} ${config.border} flex items-start gap-3.5`}>
        <div className={`p-2.5 rounded-lg ${config.bg} ${config.color} shrink-0 border ${config.border}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className={`text-sm font-semibold ${config.color}`}>{config.label}</span>
            <span className="text-[10px] uppercase font-mono tracking-wider px-1.5 py-0.5 rounded bg-white/5 text-slate-400">AI Role</span>
          </div>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">{config.desc}</p>
        </div>
      </div>
    );
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-2',
    lg: 'text-sm px-3 py-1.5 gap-2.5',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  };

  return (
    <span
      id={`ai-badge-${role.toLowerCase()}`}
      className={`inline-flex items-center rounded-full font-medium border ${config.bg} ${config.border} ${config.color} ${sizeClasses[size]}`}
    >
      <Icon className={iconSizes[size]} />
      <span>{config.label}</span>
    </span>
  );
};
