import type { Category, Goal, MonthlyTask } from '@/types/planning';

export type PlanningData = {
  categories: Category[];
  goals: Goal[];
  tasks: MonthlyTask[];
};

const STORAGE_KEY = '2026-planning-data';

export function loadData(): PlanningData {
  if (typeof window === 'undefined') {
    return { categories: [], goals: [], tasks: [] };
  }

  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return { categories: [], goals: [], tasks: [] };
  }

  try {
    return JSON.parse(stored);
  } catch {
    return { categories: [], goals: [], tasks: [] };
  }
}

export function saveData(data: PlanningData): void {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

