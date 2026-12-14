const STORAGE_KEYS = {
  rubrics: 'rubriclass_rubrics_v1',
  students: 'rubriclass_students_v1',
  results: 'rubriclass_results_v1',
} as const;

export function loadFromStorage<T>(key: keyof typeof STORAGE_KEYS, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS[key]);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: keyof typeof STORAGE_KEYS, value: T): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function getRubricMaxPoints(levels: { points: number }[], criteriaCount: number): number {
  const maxPerCriterion = levels.reduce((max, lvl) => (lvl.points > max ? lvl.points : max), 0);
  return maxPerCriterion * criteriaCount;
}

export function formatCurrentDateES(): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  return `${day}/${month}/${year}`;
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
