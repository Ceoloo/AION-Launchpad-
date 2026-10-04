import React from 'react';
import { Compass, BookOpen, Rocket, FolderKanban, Plus } from 'lucide-react';

interface BottomNavigationProps {
  currentScreen: 'landing' | 'intake' | 'recommendations' | 'mission' | 'workspace' | 'launch' | 'projects';
  onNavigate: (screen: 'intake' | 'mission' | 'workspace' | 'launch' | 'projects') => void;
  hasActiveProject: boolean;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  currentScreen,
  onNavigate,
  hasActiveProject,
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800/90 py-1.5 px-4 sm:hidden">
      <div className="max-w-md mx-auto flex items-center justify-around text-slate-400">
        <button
          type="button"
          onClick={() => onNavigate('mission')}
          disabled={!hasActiveProject}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-colors ${
            currentScreen === 'mission' ? 'text-indigo-400 font-bold' : 'hover:text-slate-200'
          } disabled:opacity-30`}
        >
          <Compass className="w-4 h-4" />
          <span className="text-[10px]">Mission</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('workspace')}
          disabled={!hasActiveProject}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-colors ${
            currentScreen === 'workspace' ? 'text-indigo-400 font-bold' : 'hover:text-slate-200'
          } disabled:opacity-30`}
        >
          <BookOpen className="w-4 h-4" />
          <span className="text-[10px]">Product</span>
        </button>

        {/* Center + New Build Action */}
        <button
          type="button"
          onClick={() => onNavigate('intake')}
          className="flex flex-col items-center justify-center -mt-4 w-11 h-11 rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border-2 border-slate-950 hover:bg-indigo-500 active:scale-95 transition-transform"
          title="Start New Build"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('launch')}
          disabled={!hasActiveProject}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-colors ${
            currentScreen === 'launch' ? 'text-indigo-400 font-bold' : 'hover:text-slate-200'
          } disabled:opacity-30`}
        >
          <Rocket className="w-4 h-4" />
          <span className="text-[10px]">Launch</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition-colors ${
            currentScreen === 'projects' ? 'text-indigo-400 font-bold' : 'hover:text-slate-200'
          }`}
        >
          <FolderKanban className="w-4 h-4" />
          <span className="text-[10px]">Builds</span>
        </button>
      </div>
    </div>
  );
};
