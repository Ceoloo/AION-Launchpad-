import React from 'react';
import { ArrowRight, Clock, Trash2, CheckCircle2, Zap } from 'lucide-react';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
  onDelete?: (id: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onSelect, onDelete }) => {
  const isComplete = project.progress === 100;
  const isPublished = project.status === 'published';

  return (
    <div
      id={`project-card-${project.id}`}
      className="rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 p-5 text-slate-100 transition-all flex flex-col justify-between group"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700/60">
            {project.selectedOpportunity?.productType.replace('_', ' ') || 'Digital Product'}
          </span>
          {isPublished ? (
            <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              Published
            </span>
          ) : isComplete ? (
            <span className="text-[11px] font-semibold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
              Ready to Launch
            </span>
          ) : (
            <span className="text-[11px] font-mono text-slate-400">
              {Math.round(project.progress)}% done
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-white tracking-tight leading-snug group-hover:text-indigo-300 transition-colors">
          {project.productContent?.title || project.selectedOpportunity?.productName || project.goal}
        </h3>

        <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
          {project.selectedOpportunity?.shortDescription || project.goal}
        </p>

        {/* Progress bar */}
        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden my-3">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all"
            style={{ width: `${Math.max(5, project.progress)}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
        <span className="text-[11px] text-slate-400 flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
        </span>

        <div className="flex items-center gap-2">
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (confirm('Delete this build?')) {
                  onDelete(project.id);
                }
              }}
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
              title="Delete build"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onSelect(project)}
            className="px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white font-medium text-xs border border-indigo-500/30 transition-all flex items-center gap-1"
          >
            <span>Open</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
