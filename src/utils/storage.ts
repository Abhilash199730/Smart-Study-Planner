import type { StudyTask, Subject, SubjectColor, TaskPriority } from '../types/study';
import { addDaysISO, getTodayISO } from './studyHelpers';

const STORAGE_KEYS = {
  SUBJECTS: 'ssp_subjects_v1',
  TASKS: 'ssp_tasks_v1',
  INITIALIZED: 'ssp_initialized_v1',
} as const;

const VALID_COLORS: ReadonlySet<SubjectColor> = new Set([
  'blue',
  'purple',
  'indigo',
  'teal',
  'amber',
  'rose',
]);

const VALID_PRIORITIES: ReadonlySet<TaskPriority> = new Set(['High', 'Medium', 'Low']);

export function createStarterData(): { subjects: Subject[]; tasks: StudyTask[] } {
  const today = getTodayISO();
  const nowIso = new Date().toISOString();

  const subjects: Subject[] = [
    {
      id: 'subj_cs201',
      name: 'Data Structures & Algorithms',
      code: 'CS 201',
      instructor: 'Prof. Elena Vance',
      color: 'blue',
      weeklyGoalHours: 8,
      createdAt: nowIso,
    },
    {
      id: 'subj_math240',
      name: 'Linear Algebra',
      code: 'MATH 240',
      instructor: 'Dr. Marcus Chen',
      color: 'purple',
      weeklyGoalHours: 6,
      createdAt: nowIso,
    },
    {
      id: 'subj_psy110',
      name: 'Cognitive Psychology',
      code: 'PSY 110',
      instructor: 'Dr. Hannah Brooks',
      color: 'indigo',
      weeklyGoalHours: 4,
      createdAt: nowIso,
    },
    {
      id: 'subj_eng105',
      name: 'Technical Writing',
      code: 'ENG 105',
      instructor: 'Prof. David Miller',
      color: 'teal',
      weeklyGoalHours: 3,
      createdAt: nowIso,
    },
  ];

  const tasks: StudyTask[] = [
    {
      id: 'task_1',
      title: 'Implement Dijkstra shortest-path lab',
      subjectId: 'subj_cs201',
      description: 'Write adjacency-list implementation, analyze O((V + E) log V) runtime, and submit unit tests.',
      priority: 'High',
      dueDate: addDaysISO(today, 1),
      completed: false,
      completedAt: null,
      createdAt: nowIso,
    },
    {
      id: 'task_2',
      title: 'Solve Eigenvalues & Eigenvectors problem set 5',
      subjectId: 'subj_math240',
      description: 'Complete exercises 1 through 14 in Chapter 5 and verify diagonalization proofs.',
      priority: 'High',
      dueDate: addDaysISO(today, 2),
      completed: false,
      completedAt: null,
      createdAt: nowIso,
    },
    {
      id: 'task_3',
      title: 'Review memory consolidation lecture notes',
      subjectId: 'subj_psy110',
      description: 'Summarize working memory vs. long-term potentiation slides for Friday quiz.',
      priority: 'Medium',
      dueDate: addDaysISO(today, 4),
      completed: false,
      completedAt: null,
      createdAt: nowIso,
    },
    {
      id: 'task_4',
      title: 'Draft system architecture specification outline',
      subjectId: 'subj_eng105',
      description: 'Prepare executive summary, audience profile, and API reference section structure.',
      priority: 'Low',
      dueDate: addDaysISO(today, 6),
      completed: false,
      completedAt: null,
      createdAt: nowIso,
    },
    {
      id: 'task_5',
      title: 'Binary search tree rotation practice',
      subjectId: 'subj_cs201',
      description: 'Trace AVL left-right and right-left rotations on paper for midterm review.',
      priority: 'Medium',
      dueDate: addDaysISO(today, -1),
      completed: true,
      completedAt: nowIso,
      createdAt: nowIso,
    },
    {
      id: 'task_6',
      title: 'Matrix transformation worksheet',
      subjectId: 'subj_math240',
      description: 'Verify orthogonal projection matrices and upload scanned solutions.',
      priority: 'Low',
      dueDate: addDaysISO(today, -2),
      completed: true,
      completedAt: nowIso,
      createdAt: nowIso,
    },
  ];

  return { subjects, tasks };
}

function isSubjectRecord(value: unknown): value is Subject {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.code === 'string' &&
    typeof item.instructor === 'string' &&
    typeof item.color === 'string' &&
    VALID_COLORS.has(item.color as SubjectColor) &&
    typeof item.weeklyGoalHours === 'number' &&
    typeof item.createdAt === 'string'
  );
}

function isStudyTaskRecord(value: unknown): value is StudyTask {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.subjectId === 'string' &&
    typeof item.description === 'string' &&
    typeof item.priority === 'string' &&
    VALID_PRIORITIES.has(item.priority as TaskPriority) &&
    typeof item.dueDate === 'string' &&
    typeof item.completed === 'boolean' &&
    (item.completedAt === null || typeof item.completedAt === 'string') &&
    typeof item.createdAt === 'string'
  );
}

export function loadStudyData(): { subjects: Subject[]; tasks: StudyTask[] } {
  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);

    if (!initialized) {
      const starter = createStarterData();
      saveSubjects(starter.subjects);
      saveTasks(starter.tasks);
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      return starter;
    }

    const rawSubjects = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
    const rawTasks = localStorage.getItem(STORAGE_KEYS.TASKS);

    const parsedSubjects: unknown = rawSubjects ? JSON.parse(rawSubjects) : [];
    const parsedTasks: unknown = rawTasks ? JSON.parse(rawTasks) : [];

    const subjects = Array.isArray(parsedSubjects)
      ? parsedSubjects.filter(isSubjectRecord)
      : [];
    const subjectIds = new Set(subjects.map((s) => s.id));
    const tasks = Array.isArray(parsedTasks)
      ? parsedTasks.filter((t): t is StudyTask => isStudyTaskRecord(t) && subjectIds.has(t.subjectId))
      : [];

    return { subjects, tasks };
  } catch {
    return createStarterData();
  }
}

export function saveSubjects(subjects: Subject[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  } catch {
    // Storage quota or privacy mode fallback
  }
}

export function saveTasks(tasks: StudyTask[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  } catch {
    // Storage quota or privacy mode fallback
  }
}

export function resetToStarterData(): { subjects: Subject[]; tasks: StudyTask[] } {
  const starter = createStarterData();
  saveSubjects(starter.subjects);
  saveTasks(starter.tasks);
  return starter;
}
