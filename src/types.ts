export type AITeamRole = 'Researcher' | 'Strategist' | 'Builder' | 'Marketer' | 'Operator';

export type ProductType = 'lead_magnet' | 'ebook_guide' | 'micro_service';

export interface UserGoalIntake {
  goal: string;
  skills: string[];
  assets: string[];
  timeframe: 'Tonight' | 'This week' | 'This month' | string;
  primaryGoal: 'Make money' | 'Generate leads' | 'Grow audience' | 'Learn AI' | 'Start a business' | string;
}

export interface Opportunity {
  id: string;
  productName: string;
  shortDescription: string;
  productType: ProductType;
  bestFor: string;
  whoWouldBuyIt: string;
  problemItSolves: string;
  whyTheyWouldPay: string;
  suggestedPrice: string;
  difficulty: 'Easy' | 'Medium';
  estimatedBuildTime: string;
  estimatedWorkCredits: number;
  firstValidationGoal: string;
}

export type StepStatus = 'not_started' | 'working' | 'needs_review' | 'complete';
export type StepExecutionMode = 'with_me' | 'for_me';

export interface AICoachMoment {
  skillTitle: string;
  whyItMatters: string;
  goodOperatorsRule: string[];
  promptSnippet: string;
  promptExplanation: string;
}

export interface MissionStep {
  id: string;
  order: number;
  title: string;
  description: string;
  role: AITeamRole;
  creditsRequired: number;
  status: StepStatus;
  mode?: StepExecutionMode;
  userPromptInput?: string;
  outputSummary?: string;
  coachMoment?: AICoachMoment;
}

export interface ProductBlueprint {
  customer: string;
  problem: string;
  offer: string;
  positioning: string;
  pricing: string;
  targetPainPoints: string[];
  transformationPromise: string;
}

export interface EbookSection {
  title: string;
  content: string;
  actionSteps: string[];
}

export interface LeadMagnetChecklistStep {
  step: string;
  detail: string;
}

export interface ProductContent {
  productType: ProductType;
  title: string;
  subtitle: string;
  // For Ebook/Guide:
  introduction?: string;
  sections?: EbookSection[];
  practicalActionSteps?: string[];
  closing?: string;
  // For Lead Magnet:
  promise?: string;
  educationalFramework?: string;
  checklist?: LeadMagnetChecklistStep[];
  // For Micro-Service:
  serviceName?: string;
  idealCustomer?: string;
  deliverables?: string[];
  processSteps?: string[];
  // Shared:
  cta: string;
}

export interface LaunchHero {
  headline: string;
  subheadline: string;
  callToAction: string;
}

export interface LaunchKit {
  productTitle: string;
  oneSentenceOffer: string;
  suggestedPrice: string;
  landingPageHero: LaunchHero;
  productDescription: string;
  socialCaption: string;
  shortFormHooks: string[];
  dmMessage: string;
  cta: string;
}

export type ProjectStatus = 'draft' | 'ready' | 'published';

export interface Project {
  id: string;
  userId?: string;
  goal: string;
  skills: string[];
  assets: string[];
  timeframe: string;
  primaryGoal: string;
  selectedOpportunity?: Opportunity;
  productType?: ProductType;
  blueprint?: ProductBlueprint;
  productContent?: ProductContent;
  launchKit?: LaunchKit;
  missionSteps: MissionStep[];
  currentStepIndex?: number;
  progress: number; // 0 - 100
  creditsUsed: number;
  xp?: number;
  status: ProjectStatus;
  publishedChannel?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type UserLevel =
  | 'Level 1: Idea Explorer'
  | 'Level 2: AI Operator'
  | 'Level 3: Product Builder'
  | 'Level 4: Launch Commander'
  | 'AI Beginner'
  | 'Builder'
  | 'Operator'
  | 'Manager'
  | 'Architect';

export interface UserProfile {
  id: string;
  name?: string;
  email?: string;
  credits: number;
  xp: number;
  level: UserLevel;
  hasSavedLead?: boolean;
}

export interface CreditTransaction {
  id: string;
  amount: number;
  action: string;
  timestamp: string;
  balanceAfter: number;
}

export interface PublishedOutcome {
  projectId: string;
  productTitle: string;
  channel: string;
  timestamp: string;
}
