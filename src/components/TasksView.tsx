import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  Flag,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { StudyTask, Subject, TaskPriority } from '../types/study';
import {
  PRIORITY_ORDER,
  SUBJECT_COLOR_MAP,
  getDueInfo,
} from '../utils/studyHelpers';

interface TasksViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  initialSubjectFilter?: string;
  onClearInitialSubjectFilter?: () => void;
  onAddTask: () => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (task: StudyTask) => void;
  onToggleTask: (taskId: string) => void;
}

type StatusFilter = 'all' | 'pending' | 'completed';
type SortOption = 'dueDate' | 'priority' | 'newest';

export function TasksView({
  tasks,
  subjects,
  initialSubjectFilter,
  onClearInitialSubjectFilter,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onToggleTask,
}: TasksViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>(
    initialSubjectFilter || 'all'
  );
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');

  useEffect(() => {
    if (initialSubjectFilter) {
      setSubjectFilter(initialSubjectFilter);
    }
  }, [initialSubjectFilter]);

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const counts = useMemo(() => {
    const completed = tasks.filter((t) => t.completed).length;
    return {
      all: tasks.length,
      pending: tasks.length - completed,
      completed,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return [...tasks]
      .filter((task) => {
        if (statusFilter === 'pending' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;
        if (subjectFilter !== 'all' && task.subjectId !== subjectFilter) return false;
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

        if (q) {
          const subject = subjectMap.get(task.subjectId);
          const subjectName = subject?.name.toLowerCase() ?? '';
          const subjectCode = subject?.code.toLowerCase() ?? '';
          const matchesTitle = task.title.toLowerCase().includes(q);
          const matchesDesc = task.description.toLowerCase().includes(q);
          const matchesSubject =
            subjectName.includes(q) || subjectCode.includes(q);
          if (!matchesTitle && !matchesDesc && !matchesSubject) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        if (sortBy === 'dueDate') {
          const dateCmp = a.dueDate.localeCompare(b.dueDate);
          if (dateCmp !== 0) return dateCmp;
          return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        }
        if (sortBy === 'priority') {
          const prioCmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
          if (prioCmp !== 0) return prioCmp;
          return a.dueDate.localeCompare(b.dueDate);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [tasks, statusFilter, subjectFilter, priorityFilter, searchQuery, sortBy, subjectMap]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'all' ||
    subjectFilter !== 'all' ||
    priorityFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setSubjectFilter('all');
    setPriorityFilter('all');
    onClearInitialSubjectFilter?.();
  };

  return (
    <div className="space-y-5">
      {/* Search, Filters & Primary CTA */}
      <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by title, notes, or subject..."
              aria-label="Search study tasks"
              className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <button
            type="button"
            onClick={onAddTask}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Task</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          {/* Segmented Status Tabs */}
          <div
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 self-start overflow-x-auto max-w-full"
            role="group"
            aria-label="Filter by completion status"
          >
            {(
              [
                { id: 'all', label: 'All', count: counts.all },
                { id: 'pending', label: 'Pending', count: counts.pending },
                { id: 'completed', label: 'Completed', count: counts.completed },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono tabular-nums ${
                      active ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Subject, Priority & Sort Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex lg:flex-wrap items-center gap-2">
            <select
              aria-label="Filter by subject"
              value={subjectFilter}
              onChange={(e) => {
                setSubjectFilter(e.target.value);
                if (e.target.value === 'all') {
                  onClearInitialSubjectFilter?.();
                }
              }}
              className="w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="all">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as 'all' | TaskPriority)
              }
              className="w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="all">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="dueDate">Sort: Due Date</option>
              <option value="priority">Sort: Priority</option>
              <option value="newest">Sort: Newest</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task List */}
      {tasks.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CheckSquare className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-slate-900">
              No study tasks yet
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Add homework, readings, or exam revision tasks with priorities and due dates to stay ahead of deadlines.
            </p>
          </div>
          <button
            type="button"
            onClick={onAddTask}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add First Task</span>
          </button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-8 text-center space-y-3">
          <p className="text-sm text-slate-600">
            No study tasks match your current filters.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between text-xs text-slate-500">
            <span className="tabular-nums">
              Showing {filteredTasks.length} of {tasks.length}{' '}
              {tasks.length === 1 ? 'task' : 'tasks'}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-medium text-blue-600 hover:text-blue-700"
              >
                Clear filters
              </button>
            )}
          </div>

          <ul className="divide-y divide-slate-100">
            {filteredTasks.map((task) => {
              const subject = subjectMap.get(task.subjectId);
              const colorToken = subject
                ? SUBJECT_COLOR_MAP[subject.color]
                : SUBJECT_COLOR_MAP.blue;
              const due = getDueInfo(task.dueDate, task.completed);

              return (
                <li
                  key={task.id}
                  className={`flex items-start justify-between gap-3 sm:gap-4 px-4 sm:px-5 py-4 transition-colors ${
                    task.completed ? 'bg-slate-50/50' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start gap-3 sm:gap-3.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={
                        task.completed
                          ? `Mark "${task.title}" as pending`
                          : `Mark "${task.title}" as completed`
                      }
                      aria-pressed={task.completed}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        task.completed
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white text-transparent hover:border-blue-600 hover:text-blue-600'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <h3
                          className={`text-sm font-medium break-words ${
                            task.completed
                              ? 'text-slate-400 line-through'
                              : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </h3>
                      </div>

                      {task.description && (
                        <p
                          className={`text-xs leading-relaxed break-words ${
                            task.completed ? 'text-slate-400' : 'text-slate-600'
                          }`}
                        >
                          {task.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 pt-0.5">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                          <span
                            className={`h-2 w-2 rounded-sm shrink-0 ${colorToken.swatchClass}`}
                            aria-hidden="true"
                          />
                          <span>{subject ? subject.name : 'Unassigned'}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            task.completed
                              ? 'text-slate-400'
                              : task.priority === 'High'
                                ? 'text-red-600'
                                : task.priority === 'Medium'
                                  ? 'text-amber-700'
                                  : 'text-blue-700'
                          }`}
                        >
                          <Flag className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{task.priority}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`tabular-nums ${
                            task.completed
                              ? 'text-emerald-700'
                              : due.urgency === 'overdue'
                                ? 'font-medium text-red-600'
                                : due.urgency === 'due-today'
                                  ? 'font-medium text-amber-700'
                                  : 'text-slate-500'
                          }`}
                        >
                          Due {due.formattedDate} ({due.relativeLabel})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit "${task.title}"`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task)}
                      aria-label={`Delete "${task.title}"`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
