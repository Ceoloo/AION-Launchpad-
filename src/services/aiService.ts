import { Opportunity, UserGoalIntake, MissionStep, ProductBlueprint, ProductContent, LaunchKit, AICoachMoment, EbookSection } from '../types';

export async function analyzeUserGoal(intake: UserGoalIntake): Promise<{ opportunities: Opportunity[]; source?: string }> {
  const res = await fetch('/api/ai/analyze-goal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(intake),
  });
  if (!res.ok) {
    throw new Error('Failed to analyze user goal');
  }
  return res.json();
}

export async function generateMission(opportunity: Opportunity, goalIntake: UserGoalIntake): Promise<{ missionSteps: MissionStep[]; blueprint: ProductBlueprint }> {
  const res = await fetch('/api/ai/generate-mission', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ opportunity, goalIntake }),
  });
  if (!res.ok) {
    throw new Error('Failed to generate mission');
  }
  return res.json();
}

export async function executeMissionStep(payload: {
  stepId: string;
  stepTitle: string;
  stepRole: string;
  mode: 'with_me' | 'for_me';
  userPromptInput?: string;
  projectContext: any;
}): Promise<{ outputSummary: string; coachMoment: AICoachMoment }> {
  const res = await fetch('/api/ai/execute-step', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error('Failed to execute mission step');
  }
  return res.json();
}

export async function generateFullProduct(opportunity: Opportunity, blueprint: ProductBlueprint, goalIntake: UserGoalIntake): Promise<{ productContent: ProductContent }> {
  const res = await fetch('/api/ai/generate-product', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ opportunity, blueprint, goalIntake }),
  });
  if (!res.ok) {
    throw new Error('Failed to generate full product');
  }
  return res.json();
}

export async function generateLaunchKit(opportunity: Opportunity, blueprint: ProductBlueprint, productContent: ProductContent): Promise<{ launchKit: LaunchKit }> {
  const res = await fetch('/api/ai/generate-launch-kit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ opportunity, blueprint, productContent }),
  });
  if (!res.ok) {
    throw new Error('Failed to generate launch kit');
  }
  return res.json();
}

export async function regenerateProductSection(sectionTitle: string, instructions: string, productContext: any): Promise<{ regeneratedSection: EbookSection }> {
  const res = await fetch('/api/ai/regenerate-section', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sectionTitle, instructions, productContext }),
  });
  if (!res.ok) {
    throw new Error('Failed to regenerate section');
  }
  return res.json();
}
