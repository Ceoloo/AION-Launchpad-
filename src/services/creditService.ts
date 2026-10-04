import { CreditTransaction } from '../types';

export const CREDIT_COSTS = {
  GOAL_ANALYSIS: 3,
  OPPORTUNITY_RESEARCH: 5,
  MISSION_GENERATION: 3,
  CUSTOMER_RESEARCH: 4,
  OFFER_GENERATION: 4,
  PRODUCT_OUTLINE: 5,
  FULL_PRODUCT_GENERATION: 15,
  LAUNCH_ASSETS: 8,
  REGENERATE_SECTION: 3,
  AI_COACH_EXPLANATION: 1,
} as const;

export type CreditActionKey = keyof typeof CREDIT_COSTS;

const STORAGE_KEY_CREDITS = 'aion_work_credits';
const STORAGE_KEY_TRANSACTIONS = 'aion_credit_transactions';

export function getInitialCredits(): number {
  const stored = localStorage.getItem(STORAGE_KEY_CREDITS);
  if (stored !== null) {
    const parsed = parseInt(stored, 10);
    if (!isNaN(parsed)) return parsed;
  }
  const defaultCredits = 100;
  localStorage.setItem(STORAGE_KEY_CREDITS, defaultCredits.toString());
  return defaultCredits;
}

export function getCreditHistory(): CreditTransaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TRANSACTIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function hasEnoughCredits(cost: number): boolean {
  const current = getInitialCredits();
  return current >= cost;
}

export function deductCredits(amount: number, actionDescription: string): { success: boolean; newBalance: number } {
  const current = getInitialCredits();
  if (current < amount) {
    return { success: false, newBalance: current };
  }

  const newBalance = Math.max(0, current - amount);
  localStorage.setItem(STORAGE_KEY_CREDITS, newBalance.toString());

  const tx: CreditTransaction = {
    id: 'tx-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
    amount,
    action: actionDescription,
    timestamp: new Date().toISOString(),
    balanceAfter: newBalance,
  };

  const history = getCreditHistory();
  history.unshift(tx);
  // Keep last 30
  localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(history.slice(0, 30)));

  // Dispatch custom event for reactive UI updates
  window.dispatchEvent(new CustomEvent('aion-credits-updated', { detail: { newBalance, transaction: tx } }));

  return { success: true, newBalance };
}

export function grantCredits(amount: number, reason: string): number {
  const current = getInitialCredits();
  const newBalance = current + amount;
  localStorage.setItem(STORAGE_KEY_CREDITS, newBalance.toString());

  const tx: CreditTransaction = {
    id: 'tx-grant-' + Date.now(),
    amount: -amount,
    action: reason,
    timestamp: new Date().toISOString(),
    balanceAfter: newBalance,
  };

  const history = getCreditHistory();
  history.unshift(tx);
  localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(history.slice(0, 30)));

  window.dispatchEvent(new CustomEvent('aion-credits-updated', { detail: { newBalance, transaction: tx } }));
  return newBalance;
}
