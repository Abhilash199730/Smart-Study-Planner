export type SubjectColor = 'blue' | 'purple' | 'indigo' | 'teal' | 'amber' | 'rose';

export type TaskPriority = 'High' | 'Medium' | 'Low';

export type AppView = 'dashboard' | 'subjects' | 'tasks' | 'progress';

export interface Subject {
  id: string;
  name: string;
  code: string;
  instructor: string;
  color: SubjectColor;
  weeklyGoalHours: number;
  createdAt: string;
}

export interface StudyTask {
  id: string;
  title: string;
  subjectId: string;
  description: string;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface SubjectFormValues {
  name: string;
  code: string;
  instructor: string;
  color: SubjectColor;
  weeklyGoalHours: string;
}

export interface TaskFormValues {
  title: string;
  subjectId: string;
  description: string;
  priority: TaskPriority;
  dueDate: string;
}
