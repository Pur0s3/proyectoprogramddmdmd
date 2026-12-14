export type AppPage = 'inicio' | 'crear' | 'evaluar' | 'resultados' | 'alumnos';

export interface RubricLevel {
  id: string;
  name: string;
  points: number;
}

export interface RubricCriterion {
  id: string;
  name: string;
  description: string;
  /** Map of levelId -> performance descriptor text */
  descriptors: Record<string, string>;
}

export interface Rubric {
  id: string;
  title: string;
  subject: string;
  description: string;
  levels: RubricLevel[];
  criteria: RubricCriterion[];
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  grade: number;
  createdAt: string;
}

export interface EvaluationCriterionScore {
  criterionId: string;
  criterionName: string;
  levelName: string;
  pointsEarned: number;
  maxPoints: number;
}

export interface EvaluationResult {
  id: string;
  studentName: string;
  rubricId: string;
  rubricTitle: string;
  date: string;
  pointsEarned: number;
  maxPoints: number;
  grade: number;
  passed: boolean;
  criteriaScores: EvaluationCriterionScore[];
  comments: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}
