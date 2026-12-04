import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import type { AppView, StudyTask, Subject } from '../types/study';
import {
  PRIORITY_ORDER,
  SUBJECT_COLOR_MAP,
  getDueInfo,
} from '../utils/studyHelpers';

interface DashboardViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  onNavigate: (view: AppView) => void;
  onViewSubjectTasks: (subjectId: string) => void;
  onToggleTask: (taskId: string) => void;
  onAddTask: () => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (task: StudyTask) => void;
  onAddSubject: () => void;
}

export function DashboardView({
  subjects,
  tasks,
  onNavigate,
  onViewSubjectTasks,
  onToggleTask,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onAddSubject,
}: DashboardViewProps) {
  const totalSubjects = subjects.length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const progressPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const overdueCount = tasks.filter(
    (t) => !t.completed && getDueInfo(t.dueDate, false).urgency === 'overdue'
  ).length;

  const upcomingTasks = [...tasks]
    .filter((t) => !t.completed)
    .sort((a, b) => {
      const dateCmp = a.dueDate.localeCompare(b.dueDate);
      if (dateCmp !== 0) return dateCmp;
      return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    })
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* KPI Metric Strip */}
      <section aria-label="Study summary statistics">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Total Subjects</span>
              <BookOpen className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {totalSubjects}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {totalSubjects === 1 ? 'Active course' : 'Active courses'}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Total Tasks</span>
              <Clock className="h-4 w-4 text-violet-600 shrink-0" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {totalTasks}
            </p>
            <p className="mt-1 text-xs text-slate-500">Tracked assignments</p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Completed Tasks</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {completedTasks}
            </p>
            <p className="mt-1 text-xs text-emerald-700 tabular-nums">
              {progressPct}% completion rate
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Pending Tasks</span>
              <AlertCircle
                className={`h-4 w-4 shrink-0 ${
                  overdueCount > 0 ? 'text-red-600' : 'text-amber-600'
                }`}
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {pendingTasks}
            </p>
            <p
              className={`mt-1 text-xs tabular-nums ${
                overdueCount > 0 ? 'text-red-600 font-medium' : 'text-slate-500'
              }`}
            >
              {overdueCount > 0
                ? `${overdueCount} overdue ${overdueCount === 1 ? 'deadline' : 'deadlines'}`
                : 'No overdue tasks'}
            </p>
          </div>
        </div>
      </section>

      {/* Overall Study Progress */}
      <section
        aria-label="Overall study progress"
        className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Overall Study Progress
            </h2>
            <p className="text-sm text-slate-500">
              {totalTasks === 0
                ? 'Add study tasks to start tracking completion across your courses.'
                : `${completedTasks} completed · ${pendingTasks} remaining across ${totalSubjects} ${totalSubjects === 1 ? 'subject' : 'subjects'}`}
            </p>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {progressPct}%
            </span>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Detailed breakdown</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div
          className="h-3 w-full rounded-full bg-slate-100 overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall study progress"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Two-column Workspace: Upcoming Tasks + Subjects Snapshot */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Upcoming Deadlines */}
        <section
          aria-label="Upcoming study tasks"
          className="xl:col-span-2 rounded-xl bg-white border border-slate-200 overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Upcoming Study Tasks
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Prioritized by nearest deadline
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  {totalTasks === 0 ? 'No study tasks yet' : 'All caught up'}
                </h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                  {totalTasks === 0
                    ? 'Create your first study task to keep track of assignments, readings, and exam deadlines.'
                    : 'Every task in your planner is completed. Add a new task whenever your next assignment comes up.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onAddTask}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>Add Study Task</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcomingTasks.map((task) => {
                const subject = subjectMap.get(task.subjectId);
                const colorToken = subject
                  ? SUBJECT_COLOR_MAP[subject.color]
                  : SUBJECT_COLOR_MAP.blue;
                const due = getDueInfo(task.dueDate, task.completed);

                return (
                  <li
                    key={task.id}
                    className="flex items-start justify-between gap-3 sm:gap-4 px-4 sm:px-6 py-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-start gap-3 sm:gap-3.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        aria-label={`Mark "${task.title}" as completed`}
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 bg-white text-transparent hover:border-blue-600 hover:text-blue-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>

                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-medium text-slate-900 break-words">
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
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
                              task.priority === 'High'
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
                              due.urgency === 'overdue'
                                ? 'font-medium text-red-600'
                                : due.urgency === 'due-today'
                                  ? 'font-medium text-amber-700'
                                  : 'text-slate-500'
                            }`}
                          >
                            {due.formattedDate} ({due.relativeLabel})
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        aria-label={`Edit "${task.title}"`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task)}
                        aria-label={`Delete "${task.title}"`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Subject Progress Snapshot */}
        <section
          aria-label="Subject progress overview"
          className="rounded-xl bg-white border border-slate-200 overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Subjects
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Progress by course
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('subjects')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Manage</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className="p-6 text-center space-y-3">
              <p className="text-sm text-slate-500">
                No subjects created yet. Add your courses to organize tasks.
              </p>
              <button
                type="button"
                onClick={onAddSubject}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Subject</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {subjects.map((subject) => {
                const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
                const doneCount = subjectTasks.filter((t) => t.completed).length;
                const totalCount = subjectTasks.length;
                const pct =
                  totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
                const token = SUBJECT_COLOR_MAP[subject.color];

                return (
                  <li key={subject.id}>
                    <button
                      type="button"
                      onClick={() => onViewSubjectTasks(subject.id)}
                      className="w-full text-left px-5 py-4 space-y-2 hover:bg-slate-50/70 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`h-2.5 w-2.5 rounded-sm shrink-0 ${token.swatchClass}`}
                            aria-hidden="true"
                          />
                          <span className="text-sm font-medium text-slate-900 truncate">
                            {subject.name}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
                          {doneCount}/{totalCount}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-200 ${token.barClass}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
