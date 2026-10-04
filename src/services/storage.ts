import { Project, UserProfile, UserLevel } from '../types';
import { getInitialCredits } from './creditService';
import { DEMO_PROJECT } from '../data/seedData';

const STORAGE_KEY_PROJECTS = 'aion_projects';
const STORAGE_KEY_ACTIVE_PROJECT_ID = 'aion_active_project_id';
const STORAGE_KEY_USER_PROFILE = 'aion_user_profile';
const STORAGE_KEY_LEADS = 'aion_captured_leads';
const STORAGE_KEY_PUBLISHED = 'aion_published_outcomes';

export function calculateUserLevel(completedStepsCount: number): { level: UserLevel; xp: number } {
  const xp = completedStepsCount * 125;
  if (completedStepsCount >= 8) return { level: 'Architect', xp };
  if (completedStepsCount >= 6) return { level: 'Manager', xp };
  if (completedStepsCount >= 4) return { level: 'Operator', xp };
  if (completedStepsCount >= 2) return { level: 'Builder', xp };
  return { level: 'AI Beginner', xp };
}

export function getUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER_PROFILE);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        credits: getInitialCredits(),
      };
    }
  } catch {
    // fallback
  }

  const defaultProfile: UserProfile = {
    id: 'user-' + Math.random().toString(36).substring(2, 9),
    credits: getInitialCredits(),
    xp: 0,
    level: 'AI Beginner',
    hasSavedLead: false,
  };

  localStorage.setItem(STORAGE_KEY_USER_PROFILE, JSON.stringify(defaultProfile));
  return defaultProfile;
}

export function updateUserProfile(updates: Partial<UserProfile>): UserProfile {
  const current = getUserProfile();
  const updated: UserProfile = {
    ...current,
    ...updates,
  };
  localStorage.setItem(STORAGE_KEY_USER_PROFILE, JSON.stringify(updated));
  return updated;
}

export function getProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROJECTS);
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list) && list.length > 0) {
        return list;
      }
    }
  } catch {
    // fallback
  }
  return [];
}

export function saveProject(project: Project): void {
  const projects = getProjects();
  const index = projects.findIndex((p) => p.id === project.id);
  const updatedProject = {
    ...project,
    updatedAt: new Date().toISOString(),
  };

  if (index >= 0) {
    projects[index] = updatedProject;
  } else {
    projects.unshift(updatedProject);
  }

  localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
  localStorage.setItem(STORAGE_KEY_ACTIVE_PROJECT_ID, project.id);

  // Recalculate level & XP from completed steps
  const completedSteps = project.missionSteps.filter((s) => s.status === 'complete').length;
  const { level, xp } = calculateUserLevel(completedSteps);
  updateUserProfile({ level, xp });

  // Sync to backend if possible
  if (typeof fetch !== 'undefined') {
    fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedProject),
    }).catch(() => {});
  }
}

export function getActiveProjectId(): string | null {
  return localStorage.getItem(STORAGE_KEY_ACTIVE_PROJECT_ID);
}

export function setActiveProjectId(id: string): void {
  localStorage.setItem(STORAGE_KEY_ACTIVE_PROJECT_ID, id);
}

export function getActiveProject(): Project | null {
  const activeId = getActiveProjectId();
  const projects = getProjects();
  if (activeId) {
    const found = projects.find((p) => p.id === activeId);
    if (found) return found;
  }
  return projects[0] || null;
}

export function deleteProject(id: string): void {
  const projects = getProjects().filter((p) => p.id !== id);
  localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
  if (getActiveProjectId() === id) {
    localStorage.removeItem(STORAGE_KEY_ACTIVE_PROJECT_ID);
  }
}

export function getCapturedLead(): { name?: string; email?: string } | null {
  const profile = getUserProfile();
  if (profile.hasSavedLead && profile.email) {
    return { name: profile.name, email: profile.email };
  }
  return null;
}

export function loadDemoProject(): Project {
  saveProject(DEMO_PROJECT);
  setActiveProjectId(DEMO_PROJECT.id);
  updateUserProfile({
    level: 'Architect',
    xp: 1000,
    hasSavedLead: true,
    name: 'Alex (Fitness Creator)',
  });
  return DEMO_PROJECT;
}

export function saveLead(leadData: {
  name: string;
  email: string;
  projectId?: string;
  projectSummary?: string;
  metadata?: Record<string, any>;
}): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LEADS);
    const leads = raw ? JSON.parse(raw) : [];
    leads.unshift({
      ...leadData,
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem(STORAGE_KEY_LEADS, JSON.stringify(leads));
  } catch {}

  updateUserProfile({
    name: leadData.name,
    email: leadData.email,
    hasSavedLead: true,
  });

  if (typeof fetch !== 'undefined') {
    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(leadData),
    }).catch(() => {});
  }
}

export function savePublishedOutcome(outcomeData: {
  projectId: string;
  channel: string;
  productTitle: string;
}): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PUBLISHED);
    const list = raw ? JSON.parse(raw) : [];
    list.unshift({
      ...outcomeData,
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem(STORAGE_KEY_PUBLISHED, JSON.stringify(list));
  } catch {}

  // Update active project status
  const project = getActiveProject();
  if (project && project.id === outcomeData.projectId) {
    saveProject({
      ...project,
      status: 'published',
      publishedChannel: outcomeData.channel,
      publishedAt: new Date().toISOString(),
    });
  }

  if (typeof fetch !== 'undefined') {
    fetch('/api/publish-outcome', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(outcomeData),
    }).catch(() => {});
  }
}
