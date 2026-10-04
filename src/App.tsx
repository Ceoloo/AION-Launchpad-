import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Zap,
  FolderKanban,
  Plus,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  Project,
  Opportunity,
  UserGoalIntake,
  MissionStep,
  StepExecutionMode,
  UserLevel,
} from './types';
import { WorkCreditBadge } from './components/WorkCreditBadge';
import { LandingHero } from './components/LandingHero';
import { GoalInput } from './components/GoalInput';
import { OpportunityCard } from './components/OpportunityCard';
import { MissionProgress } from './components/MissionProgress';
import { MissionStepCard } from './components/MissionStepCard';
import { ProductEditor } from './components/ProductEditor';
import { LaunchKit } from './components/LaunchKit';
import { LeadCaptureModal } from './components/LeadCaptureModal';
import { ProjectCard } from './components/ProjectCard';
import { BottomNavigation } from './components/BottomNavigation';
import { LoadingGenerationState } from './components/LoadingGenerationState';
import { ErrorRetryState } from './components/ErrorRetryState';

import {
  analyzeUserGoal,
  generateMission,
  executeMissionStep,
  generateFullProduct,
  generateLaunchKit,
} from './services/aiService';
import {
  deductCredits,
  hasEnoughCredits,
} from './services/creditService';
import {
  getProjects,
  saveProject,
  deleteProject,
  getActiveProject,
  setActiveProjectId,
  getCapturedLead,
} from './services/storage';
import { trackEvent } from './services/analytics';
import { DEMO_PROJECT } from './data/seedData';

type Screen = 'landing' | 'intake' | 'recommendations' | 'mission' | 'workspace' | 'launch' | 'projects';

export function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('landing');
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [projectsList, setProjectsList] = useState<Project[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [currentIntake, setCurrentIntake] = useState<UserGoalIntake | null>(null);

  // Loading & Error states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingConfig, setLoadingConfig] = useState<{
    role: any;
    title: string;
    subtitle?: string;
    steps?: string[];
  }>({
    role: 'Researcher',
    title: 'Synthesizing...',
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryAction, setRetryAction] = useState<(() => void) | null>(null);

  // Active step execution tracker
  const [executingStepId, setExecutingStepId] = useState<string | null>(null);

  // Lead capture modal state
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [leadModalConfig, setLeadModalConfig] = useState<{
    headline?: string;
    copy?: string;
    allowDismiss?: boolean;
    pendingAction?: () => void;
  }>({});

  // Initialize state from storage
  useEffect(() => {
    const storedProjects = getProjects();
    setProjectsList(storedProjects);

    const activeProj = getActiveProject();
    if (activeProj) {
      setActiveProject(activeProj);
    }
  }, []);

  // Compute XP and Level
  const calculateXPAndLevel = (project: Project | null): { xp: number; level: UserLevel } => {
    if (!project) return { xp: 0, level: 'Level 1: Idea Explorer' };
    let xp = 20; // Intake completed
    if (project.selectedOpportunity) xp += 30;
    const completedSteps = project.missionSteps?.filter((s) => s.status === 'complete').length || 0;
    xp += completedSteps * 25;
    if (project.productContent) xp += 60;
    if (project.status === 'published') xp += 100;

    let level: UserLevel = 'Level 1: Idea Explorer';
    if (xp >= 200) level = 'Level 4: Launch Commander';
    else if (xp >= 100) level = 'Level 3: Product Builder';
    else if (xp >= 40) level = 'Level 2: AI Operator';

    return { xp, level };
  };

  // Helper to load the seed demo project
  const handleLoadDemoProject = () => {
    setActiveProject(DEMO_PROJECT);
    setActiveProjectId(DEMO_PROJECT.id);
    saveProject(DEMO_PROJECT);
    setProjectsList((prev) => {
      const filtered = prev.filter((p) => p.id !== DEMO_PROJECT.id);
      return [DEMO_PROJECT, ...filtered];
    });
    setCurrentScreen('mission');
    trackEvent('demo_project_loaded', { projectId: DEMO_PROJECT.id });
  };

  // Step 1: Submit Goal Intake -> AI Researcher analyzes
  const handleGoalIntakeSubmit = async (intake: UserGoalIntake) => {
    if (!hasEnoughCredits(5)) {
      alert('You need 5 Work Credits to run market research. Click the credit badge to top up.');
      return;
    }

    setCurrentIntake(intake);
    setIsLoading(true);
    setLoadingConfig({
      role: 'Researcher',
      title: 'AI Researcher is Scanning Opportunities',
      subtitle: 'Analyzing buyer pain points, target niches, and monetization angles...',
      steps: [
        'Evaluating skills and existing audience assets',
        'Filtering for high-demand digital formats ($9–$49)',
        'Synthesizing 3 sellable product opportunities',
        'Drafting validation objectives',
      ],
    });
    setErrorMessage(null);

    const executeAnalysis = async () => {
      try {
        const result = await analyzeUserGoal(intake);
        deductCredits(5, 'AI Opportunity Market Research');
        setOpportunities(result.opportunities);
        setCurrentScreen('recommendations');
        trackEvent('opportunities_generated', { count: result.opportunities.length });
      } catch (err: any) {
        setErrorMessage(err.message || 'Failed to analyze opportunities');
        setRetryAction(() => () => handleGoalIntakeSubmit(intake));
      } finally {
        setIsLoading(false);
      }
    };

    executeAnalysis();
  };

  // Step 2: Select Opportunity -> Create Mission
  const handleSelectOpportunity = async (opp: Opportunity) => {
    setSelectedOpportunity(opp);

    // Check if lead captured already. If not, trigger gentle save modal
    const lead = getCapturedLead();
    if (!lead) {
      setLeadModalConfig({
        headline: 'Save Your Build',
        copy: "We'll save your mission so you don't lose your progress.",
        allowDismiss: true,
        pendingAction: () => startOpportunityBuild(opp),
      });
      setShowLeadModal(true);
      return;
    }

    startOpportunityBuild(opp);
  };

  const startOpportunityBuild = async (opp: Opportunity) => {
    if (!hasEnoughCredits(5)) {
      alert('You need 5 Work Credits to initialize this mission.');
      return;
    }

    setIsLoading(true);
    setLoadingConfig({
      role: 'Strategist',
      title: 'AI Strategist is Blueprinting Your Mission',
      subtitle: 'Converting chosen opportunity into an 8-step actionable launch roadmap...',
      steps: [
        'Formulating commercial blueprint',
        'Mapping customer persona & transformation hook',
        'Assigning specialized AI workforce to each milestone',
        'Preparing step-by-step deliverable templates',
      ],
    });

    try {
      const intake = currentIntake || {
        goal: opp.productName,
        skills: ['General skills'],
        assets: ['Knowledge'],
        timeframe: 'This week',
        primaryGoal: 'Make money',
      };

      const { missionSteps, blueprint } = await generateMission(opp, intake);
      deductCredits(5, `Mission initialization: ${opp.productName}`);

      const newProject: Project = {
        id: `proj_${Date.now()}`,
        goal: intake.goal,
        skills: intake.skills,
        assets: intake.assets,
        timeframe: intake.timeframe,
        primaryGoal: intake.primaryGoal,
        selectedOpportunity: opp,
        productType: opp.productType,
        blueprint,
        missionSteps,
        currentStepIndex: 0,
        progress: 12.5,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        creditsUsed: 10,
        xp: 30,
      };

      setActiveProject(newProject);
      setActiveProjectId(newProject.id);
      saveProject(newProject);
      setProjectsList((prev) => [newProject, ...prev]);

      setCurrentScreen('mission');
      trackEvent('opportunity_selected', { opportunityId: opp.id, productName: opp.productName });
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to initialize mission');
      setRetryAction(() => () => startOpportunityBuild(opp));
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Execute a Mission Step
  const handleExecuteMissionStep = async (
    stepId: string,
    mode: StepExecutionMode,
    userPromptInput?: string
  ) => {
    if (!activeProject) return;

    const step = activeProject.missionSteps.find((s) => s.id === stepId);
    if (!step) return;

    if (!hasEnoughCredits(step.creditsRequired)) {
      alert(`You need ${step.creditsRequired} Work Credits to execute this step.`);
      return;
    }

    setExecutingStepId(stepId);

    try {
      // Special logic for Step 5 (Build the product):
      if (step.order === 5 && !activeProject.productContent) {
        // Execute full product generation
        const { productContent } = await generateFullProduct(
          activeProject.selectedOpportunity!,
          activeProject.blueprint!,
          {
            goal: activeProject.goal,
            skills: activeProject.skills,
            assets: activeProject.assets,
            timeframe: activeProject.timeframe,
            primaryGoal: activeProject.primaryGoal,
          }
        );

        deductCredits(step.creditsRequired, `Full Product Build: ${step.title}`);

        const updatedSteps = activeProject.missionSteps.map((s) => {
          if (s.id === stepId) {
            return {
              ...s,
              status: 'complete' as const,
              outputSummary: `Fully structured and generated ${productContent.sections?.length || 3}-module ${activeProject.selectedOpportunity?.productName}.`,
              coachMoment: {
                skillTitle: 'Modular Asset Generation',
                whyItMatters: 'Instead of asking AI to "write a book", you guided it to create structured, actionable sections with checklists.',
                goodOperatorsRule: [
                  'Break deliverables into discrete modules',
                  'Demand tangible action checklists, not fluff',
                  'Focus on rapid transformation for the buyer',
                ],
                promptSnippet: `TASK: Generate complete ${activeProject.selectedOpportunity?.productType}\nAUDIENCE: ${activeProject.blueprint?.customer}\nPROMISE: ${activeProject.blueprint?.transformationPromise}\nFORMAT: Title, Subtitle, Intro, 3 Deep Sections, Action Steps, Final CTA`,
                promptExplanation: 'By setting section schemas and action step requirements, AI generates an actual sellable asset rather than generic filler.',
              },
            };
          }
          return s;
        });

        const completedCount = updatedSteps.filter((s) => s.status === 'complete').length;
        const newProgress = Math.round((completedCount / updatedSteps.length) * 100);

        const updatedProject: Project = {
          ...activeProject,
          productContent,
          missionSteps: updatedSteps,
          progress: Math.max(activeProject.progress, newProgress),
          updatedAt: new Date().toISOString(),
          creditsUsed: activeProject.creditsUsed + step.creditsRequired,
        };

        setActiveProject(updatedProject);
        saveProject(updatedProject);
        trackEvent('step_executed', { stepId, stepTitle: step.title, order: step.order });
        return;
      }

      // Special logic for Step 6/7 (Launch Kit generation)
      if ((step.order === 6 || step.order === 7) && !activeProject.launchKit) {
        const { launchKit } = await generateLaunchKit(
          activeProject.selectedOpportunity!,
          activeProject.blueprint!,
          activeProject.productContent || {
            title: activeProject.selectedOpportunity!.productName,
            subtitle: activeProject.selectedOpportunity!.shortDescription,
            productType: activeProject.selectedOpportunity!.productType,
          }
        );

        deductCredits(step.creditsRequired, `Launch Kit: ${step.title}`);

        const updatedSteps = activeProject.missionSteps.map((s) => {
          if (s.id === stepId) {
            return {
              ...s,
              status: 'complete' as const,
              outputSummary: `Generated Landing Page hero, 3 viral video hooks, TikTok caption, and DM outreach script.`,
              coachMoment: {
                skillTitle: 'Audience-First Launch Messaging',
                whyItMatters: 'You delegated multi-format distribution assets rather than writing one generic sales pitch.',
                goodOperatorsRule: [
                  'Hook the problem in the first 3 seconds',
                  'Anchor the offer to a specific numerical price',
                  'Provide a zero-friction next action (DM or link in bio)',
                ],
                promptSnippet: `TASK: Generate multi-channel launch kit\nTARGET: ${activeProject.blueprint?.customer}\nOFFER: ${launchKit.oneSentenceOffer}\nDELIVERABLES: Landing page hero, TikTok captions, 3 video hooks, 1:1 DM script`,
                promptExplanation: 'Great operators create multiple distribution vectors from a single core asset.',
              },
            };
          }
          return s;
        });

        const completedCount = updatedSteps.filter((s) => s.status === 'complete').length;
        const newProgress = Math.round((completedCount / updatedSteps.length) * 100);

        const updatedProject: Project = {
          ...activeProject,
          launchKit,
          missionSteps: updatedSteps,
          progress: Math.max(activeProject.progress, newProgress),
          updatedAt: new Date().toISOString(),
          creditsUsed: activeProject.creditsUsed + step.creditsRequired,
        };

        setActiveProject(updatedProject);
        saveProject(updatedProject);
        trackEvent('step_executed', { stepId, stepTitle: step.title, order: step.order });
        return;
      }

      // Standard mission step execution
      const result = await executeMissionStep({
        stepId,
        stepTitle: step.title,
        stepRole: step.role,
        mode,
        userPromptInput,
        projectContext: activeProject,
      });

      deductCredits(step.creditsRequired, `${step.role}: ${step.title}`);

      const updatedSteps = activeProject.missionSteps.map((s) => {
        if (s.id === stepId) {
          return {
            ...s,
            status: 'complete' as const,
            outputSummary: result.outputSummary,
            coachMoment: result.coachMoment,
          };
        }
        return s;
      });

      const completedCount = updatedSteps.filter((s) => s.status === 'complete').length;
      const newProgress = Math.round((completedCount / updatedSteps.length) * 100);

      const updatedProject: Project = {
        ...activeProject,
        missionSteps: updatedSteps,
        progress: Math.max(activeProject.progress, newProgress),
        updatedAt: new Date().toISOString(),
        creditsUsed: activeProject.creditsUsed + step.creditsRequired,
      };

      setActiveProject(updatedProject);
      saveProject(updatedProject);
      trackEvent('step_executed', { stepId, stepTitle: step.title, order: step.order });
    } catch (err: any) {
      alert(`Step execution error: ${err.message || 'Please try again'}`);
    } finally {
      setExecutingStepId(null);
    }
  };

  // Delete project from builds list
  const handleDeleteProject = (id: string) => {
    deleteProject(id);
    const updated = projectsList.filter((p) => p.id !== id);
    setProjectsList(updated);
    if (activeProject?.id === id) {
      setActiveProject(null);
      setCurrentScreen('landing');
    }
  };

  const { xp, level } = calculateXPAndLevel(activeProject);

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white pb-20 sm:pb-8">
      {/* Top Global Navigation Bar */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setCurrentScreen('landing')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30 group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4 fill-white" />
            </div>
            <div>
              <span className="text-sm font-black tracking-tight text-white block">
                AION <span className="text-indigo-400">Launchpad</span>
              </span>
              <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block -mt-0.5">
                AI Business Builder
              </span>
            </div>
          </button>

          {/* Center navigation on desktop */}
          <nav className="hidden sm:flex items-center gap-1 p-1 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-medium">
            <button
              type="button"
              onClick={() => setCurrentScreen('landing')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                currentScreen === 'landing' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Home
            </button>

            <button
              type="button"
              onClick={() => setCurrentScreen('mission')}
              disabled={!activeProject}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                currentScreen === 'mission' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-white'
              } disabled:opacity-40`}
            >
              Active Mission
            </button>

            <button
              type="button"
              onClick={() => setCurrentScreen('workspace')}
              disabled={!activeProject || !activeProject.productContent}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                currentScreen === 'workspace' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-white'
              } disabled:opacity-40`}
            >
              Product
            </button>

            <button
              type="button"
              onClick={() => setCurrentScreen('launch')}
              disabled={!activeProject || !activeProject.launchKit}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                currentScreen === 'launch' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-white'
              } disabled:opacity-40`}
            >
              Launch Center
            </button>

            <button
              type="button"
              onClick={() => setCurrentScreen('projects')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                currentScreen === 'projects' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Builds ({projectsList.length})
            </button>
          </nav>

          {/* Right actions: Work Credits & New Build */}
          <div className="flex items-center gap-2.5">
            <WorkCreditBadge />

            <button
              id="btn-nav-new-build"
              type="button"
              onClick={() => setCurrentScreen('intake')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Build</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main App Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Loading Overlay state */}
        {isLoading && (
          <LoadingGenerationState
            role={loadingConfig.role}
            title={loadingConfig.title}
            subtitle={loadingConfig.subtitle}
            steps={loadingConfig.steps}
          />
        )}

        {/* Error State */}
        {!isLoading && errorMessage && (
          <ErrorRetryState
            error={errorMessage}
            onRetry={() => {
              setErrorMessage(null);
              if (retryAction) retryAction();
            }}
            onGoBack={() => {
              setErrorMessage(null);
              setCurrentScreen('landing');
            }}
            onLoadDemo={handleLoadDemoProject}
          />
        )}

        {/* Screen 1: Landing */}
        {!isLoading && !errorMessage && currentScreen === 'landing' && (
          <LandingHero
            onStart={() => setCurrentScreen('intake')}
            onLoadDemo={handleLoadDemoProject}
          />
        )}

        {/* Screen 2: Goal Intake */}
        {!isLoading && !errorMessage && currentScreen === 'intake' && (
          <GoalInput onSubmit={handleGoalIntakeSubmit} isLoading={isLoading} />
        )}

        {/* Screen 3: Opportunity Recommendations Stack */}
        {!isLoading && !errorMessage && currentScreen === 'recommendations' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setCurrentScreen('intake')}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Adjust Goal</span>
              </button>

              <span className="text-xs text-slate-400 font-mono">
                {opportunities.length} Commercial Angles Found
              </span>
            </div>

            <div className="text-center max-w-lg mx-auto space-y-2">
              <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-400 font-semibold">
                AI Researcher Deliverable
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Pick Your First Digital Product
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                Choose the opportunity with the fastest path to your first sellable asset.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
              {opportunities.map((opp) => (
                <OpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  onSelect={handleSelectOpportunity}
                  isSelected={selectedOpportunity?.id === opp.id}
                  isLoading={isLoading}
                />
              ))}
            </div>
          </div>
        )}

        {/* Screen 4: Active Mission Screen */}
        {!isLoading && !errorMessage && currentScreen === 'mission' && activeProject && (
          <div className="space-y-6">
            {/* Top Back / Breadcrumb */}
            <div className="flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentScreen('projects')}
                  className="hover:text-white inline-flex items-center gap-1"
                >
                  <FolderKanban className="w-3.5 h-3.5" />
                  <span>All Builds</span>
                </button>
                <span>/</span>
                <span className="text-slate-200 font-medium truncate max-w-[200px]">
                  {activeProject.selectedOpportunity?.productName || activeProject.goal}
                </span>
              </div>

              {/* Fast Jump to Product Workspace if available */}
              {activeProject.productContent && (
                <button
                  type="button"
                  onClick={() => setCurrentScreen('workspace')}
                  className="text-indigo-400 hover:text-indigo-300 font-semibold inline-flex items-center gap-1"
                >
                  <span>View Product</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Mission Progress Tracker */}
            <MissionProgress
              progress={activeProject.progress}
              totalSteps={activeProject.missionSteps.length}
              completedSteps={activeProject.missionSteps.filter((s) => s.status === 'complete').length}
              userLevel={level}
              xp={xp}
              missionTitle={`MISSION: ${activeProject.selectedOpportunity?.productName || 'Build Digital Asset'}`}
            />

            {/* Mission Steps List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 font-mono">
                  Execution Milestones ({activeProject.missionSteps.length})
                </h3>
                <span className="text-xs text-slate-400">
                  Select "Do It For Me" or customize instructions
                </span>
              </div>

              {activeProject.missionSteps.map((step, idx) => (
                <MissionStepCard
                  key={step.id}
                  step={step}
                  isActive={step.status !== 'complete' && (idx === 0 || activeProject.missionSteps[idx - 1]?.status === 'complete')}
                  onExecute={handleExecuteMissionStep}
                  isExecuting={executingStepId === step.id}
                  onJumpToProduct={() => setCurrentScreen('workspace')}
                />
              ))}
            </div>

            {/* Bottom Floating Navigation to Workspace when Step 5+ is done */}
            {activeProject.productContent && (
              <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-white block">Digital Asset Generated!</span>
                  <span className="text-[11px] text-slate-400">
                    Review your modules, export markdown, or generate launch marketing copy.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentScreen('workspace')}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs whitespace-nowrap transition-colors shadow-md"
                >
                  Open Workspace →
                </button>
              </div>
            )}
          </div>
        )}

        {/* Screen 5: Product Workspace */}
        {!isLoading && !errorMessage && currentScreen === 'workspace' && activeProject && (
          <div className="space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <button
                type="button"
                onClick={() => setCurrentScreen('mission')}
                className="inline-flex items-center gap-1.5 hover:text-white font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Mission</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentScreen('launch')}
                className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                <span>Launch Center</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <ProductEditor
              project={activeProject}
              onUpdateProject={(updated) => {
                setActiveProject(updated);
                saveProject(updated);
              }}
              onJumpToLaunch={() => setCurrentScreen('launch')}
            />
          </div>
        )}

        {/* Screen 6: Launch Center */}
        {!isLoading && !errorMessage && currentScreen === 'launch' && activeProject && (
          <div className="space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <button
                type="button"
                onClick={() => setCurrentScreen('workspace')}
                className="inline-flex items-center gap-1.5 hover:text-white font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Product</span>
              </button>

              <span className="text-xs text-emerald-400 font-mono font-medium">
                Asset Status: {activeProject.status.toUpperCase()}
              </span>
            </div>

            <LaunchKit
              project={activeProject}
              onOpenProduct={() => setCurrentScreen('workspace')}
              onProjectUpdated={(updated) => {
                setActiveProject(updated);
                saveProject(updated);
              }}
            />
          </div>
        )}

        {/* Screen 7: Builds / Projects Dashboard */}
        {!isLoading && !errorMessage && currentScreen === 'projects' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white">Your Saved Builds</h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Every product, blueprint, and launch kit you’ve constructed.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCurrentScreen('intake')}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/20"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Build</span>
              </button>
            </div>

            {projectsList.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center text-slate-400 space-y-4">
                <FolderKanban className="w-10 h-10 text-slate-600 mx-auto" />
                <div>
                  <h3 className="text-sm font-bold text-white">No Builds Yet</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    Start your first mission to build an ebook, lead magnet, or micro-service offer with AI.
                  </p>
                </div>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setCurrentScreen('intake')}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs"
                  >
                    Start a Build
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadDemoProject}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-700"
                  >
                    Load Sample Project
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {projectsList.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onSelect={(p) => {
                      setActiveProject(p);
                      setActiveProjectId(p.id);
                      setCurrentScreen(p.productContent ? 'workspace' : 'mission');
                    }}
                    onDelete={handleDeleteProject}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNavigation
        currentScreen={currentScreen}
        onNavigate={(screen) => setCurrentScreen(screen)}
        hasActiveProject={!!activeProject}
      />

      {/* Lead Capture Modal */}
      <LeadCaptureModal
        isOpen={showLeadModal}
        onClose={() => {
          setShowLeadModal(false);
          if (leadModalConfig.pendingAction) {
            leadModalConfig.pendingAction();
          }
        }}
        onCaptured={(name, email) => {
          setShowLeadModal(false);
          if (leadModalConfig.pendingAction) {
            leadModalConfig.pendingAction();
          }
        }}
        project={activeProject || (selectedOpportunity ? {
          id: 'draft',
          goal: selectedOpportunity.productName,
          skills: [],
          assets: [],
          timeframe: 'This week',
          primaryGoal: 'Make money',
          selectedOpportunity,
          productType: selectedOpportunity.productType,
          missionSteps: [],
          currentStepIndex: 0,
          progress: 0,
          status: 'draft',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          creditsUsed: 5,
          xp: 20,
        } : null)}
        allowDismiss={leadModalConfig.allowDismiss ?? true}
        headline={leadModalConfig.headline}
        copy={leadModalConfig.copy}
      />
    </div>
  );
}

export default App;
