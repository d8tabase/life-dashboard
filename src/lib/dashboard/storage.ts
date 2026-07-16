import { Goals, IntegrationTokens } from './types';

const TOKENS_KEY = 'ld_tokens';
const GOALS_KEY = 'ld_goals';

const DEFAULT_GOALS: Goals = {
  steps: 10000,
  sleepMinutes: 480,
  focusMinutes: 240,
  calories: 2200,
  activeMinutes: 60,
};

export function getTokens(): IntegrationTokens {
  try {
    const raw = localStorage.getItem(TOKENS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function setTokens(patch: Partial<IntegrationTokens>): void {
  const current = getTokens();
  localStorage.setItem(TOKENS_KEY, JSON.stringify({ ...current, ...patch }));
}

export function clearToken(key: keyof IntegrationTokens): void {
  const current = getTokens();
  delete current[key];
  localStorage.setItem(TOKENS_KEY, JSON.stringify(current));
}

export function getGoals(): Goals {
  try {
    const raw = localStorage.getItem(GOALS_KEY);
    return raw ? { ...DEFAULT_GOALS, ...JSON.parse(raw) } : DEFAULT_GOALS;
  } catch {
    return DEFAULT_GOALS;
  }
}

export function setGoals(patch: Partial<Goals>): void {
  const current = getGoals();
  localStorage.setItem(GOALS_KEY, JSON.stringify({ ...current, ...patch }));
}
