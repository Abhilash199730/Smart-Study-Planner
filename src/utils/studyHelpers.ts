import type { SubjectColor, TaskPriority } from '../types/study';

export const SUBJECT_COLOR_MAP: Record<
  SubjectColor,
  {
    label: string;
    swatchClass: string;
    textClass: string;
    barClass: string;
    tintClass: string;
  }
> = {
  blue: {
    label: 'Cobalt Blue',
    swatchClass: 'bg-blue-600',
    textClass: 'text-blue-700',
    barClass: 'bg-blue-600',
    tintClass: 'bg-blue-50',
  },
  purple: {
    label: 'Royal Purple',
    swatchClass: 'bg-violet-600',
    textClass: 'text-violet-700',
    barClass: 'bg-violet-600',
    tintClass: 'bg-violet-50',
  },
  indigo: {
    label: 'Indigo',
    swatchClass: 'bg-indigo-600',
    textClass: 'text-indigo-700',
    barClass: 'bg-indigo-600',
    tintClass: 'bg-indigo-50',
  },
  teal: {
    label: 'Teal',
    swatchClass: 'bg-teal-600',
    textClass: 'text-teal-700',
    barClass: 'bg-teal-600',
    tintClass: 'bg-teal-50',
  },
  amber: {
    label: 'Amber',
    swatchClass: 'bg-amber-600',
    textClass: 'text-amber-700',
    barClass: 'bg-amber-600',
    tintClass: 'bg-amber-50',
  },
  rose: {
    label: 'Crimson Rose',
    swatchClass: 'bg-rose-600',
    textClass: 'text-rose-700',
    barClass: 'bg-rose-600',
    tintClass: 'bg-rose-50',
  },
};

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function formatLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO(): string {
  return formatLocalDateISO(new Date());
}

export function addDaysISO(baseISO: string, days: number): string {
  const parsed = parseLocalDate(baseISO);
  if (!parsed) return getTodayISO();
  parsed.setDate(parsed.getDate() + days);
  return formatLocalDateISO(parsed);
}

export function parseLocalDate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function formatDisplayDate(isoDate: string): string {
  const parsed = parseLocalDate(isoDate);
  if (!parsed) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDayDifferenceFromToday(isoDate: string): number | null {
  const target = parseLocalDate(isoDate);
  const today = parseLocalDate(getTodayISO());
  if (!target || !today) return null;
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((target.getTime() - today.getTime()) / msPerDay);
}

export type DueUrgency = 'completed' | 'overdue' | 'due-today' | 'due-soon' | 'upcoming';

export function getDueInfo(
  dueDate: string,
  completed: boolean
): { urgency: DueUrgency; relativeLabel: string; formattedDate: string } {
  const formattedDate = formatDisplayDate(dueDate);
  if (completed) {
    return {
      urgency: 'completed',
      relativeLabel: 'Completed',
      formattedDate,
    };
  }

  const diff = getDayDifferenceFromToday(dueDate);
  if (diff === null) {
    return {
      urgency: 'upcoming',
      relativeLabel: formattedDate,
      formattedDate,
    };
  }

  if (diff < 0) {
    const absDays = Math.abs(diff);
    return {
      urgency: 'overdue',
      relativeLabel: absDays === 1 ? 'Overdue by 1 day' : `Overdue by ${absDays} days`,
      formattedDate,
    };
  }

  if (diff === 0) {
    return {
      urgency: 'due-today',
      relativeLabel: 'Due today',
      formattedDate,
    };
  }

  if (diff === 1) {
    return {
      urgency: 'due-soon',
      relativeLabel: 'Due tomorrow',
      formattedDate,
    };
  }

  if (diff <= 3) {
    return {
      urgency: 'due-soon',
      relativeLabel: `Due in ${diff} days`,
      formattedDate,
    };
  }

  return {
    urgency: 'upcoming',
    relativeLabel: `In ${diff} days`,
    formattedDate,
  };
}
