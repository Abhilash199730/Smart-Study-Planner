import { CheckCircle2, Clock, Flag, Plus } from 'lucide-react';
import type { StudyTask, Subject, TaskPriority } from '../types/study';
import {
  SUBJECT_COLOR_MAP,
  getDayDifferenceFromToday,
  getDueInfo,
} from '../utils/studyHelpers';

interface ProgressViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  onToggleTask: (taskId: string) => void;
  onAddTask: () => void;
}

const PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];

export function ProgressView({
  subjects,
  tasks,
  onToggleTask,
  onAddTask,
}: ProgressViewProps) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const overallPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const overdueTasks = tasks.filter(
    (t) => !t.completed && getDueInfo(t.dueDate, false).urgency === 'overdue'
  );
  const dueSoonTasks = tasks
    .filter((t) => {
      if (t.completed) return false;
      const diff = getDayDifferenceFromToday(t.dueDate);
      return diff !== null && diff >= 0 && diff <= 7;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  if (totalTasks === 0 && subjects.length === 0) {
    return (
      <div className="rounded-xl bg-white border border-slate-200 p-10 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h2 className="font-display text-base font-semibold text-slate-900">
            No study progress recorded yet
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Add subjects and study tasks to monitor completion statistics across priorities and courses.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddTask}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Add Study Task</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Progress Summary */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Study Progress Overview
            </h2>
            <p className="text-sm text-slate-500">
              Live completion statistics calculated from your saved study tasks.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {overallPct}%
            </span>
            <p className="text-xs text-slate-500 tabular-nums">
              {completedTasks} of {totalTasks} completed
            </p>
          </div>
        </div>

        <div
          className="h-3.5 w-full rounded-full bg-slate-100 overflow-hidden"
          role="progressbar"
          aria-valuenow={overallPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall task completion percentage"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-200"
            style={{ width: `${overallPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
          <div>
            <span className="text-xs text-slate-500">Completed Tasks</span>
            <p className="mt-1 font-display text-xl font-bold text-emerald-700 tabular-nums">
              {completedTasks}
            </p>
          </div>
          <div>
            <span className="text-xs text-slate-500">Pending Tasks</span>
            <p className="mt-1 font-display text-xl font-bold text-blue-700 tabular-nums">
              {pendingTasks}
            </p>
          </div>
          <div>
            <span className="text-xs text-slate-500">Overdue Tasks</span>
            <p
              className={`mt-1 font-display text-xl font-bold tabular-nums ${
                overdueTasks.length > 0 ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {overdueTasks.length}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Progress by Priority */}
        <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Completion by Priority
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Task progress grouped by urgency level
            </p>
          </div>

          <div className="space-y-4">
            {PRIORITIES.map((priority) => {
              const tierTasks = tasks.filter((t) => t.priority === priority);
              const done = tierTasks.filter((t) => t.completed).length;
              const total = tierTasks.length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;

              const barColor =
                priority === 'High'
                  ? 'bg-red-600'
                  : priority === 'Medium'
                    ? 'bg-amber-500'
                    : 'bg-blue-600';

              return (
                <div key={priority} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {priority} Priority
                    </span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {done}/{total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Deadlines This Week */}
        <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Deadlines Within 7 Days
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {overdueTasks.length > 0
                  ? `${overdueTasks.length} overdue · ${dueSoonTasks.length} due this week`
                  : `${dueSoonTasks.length} pending ${dueSoonTasks.length === 1 ? 'task' : 'tasks'} due soon`}
              </p>
            </div>
            <Clock className="h-4 w-4 text-violet-600" aria-hidden="true" />
          </div>

          {overdueTasks.length === 0 && dueSoonTasks.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              No overdue or upcoming tasks in the next 7 days.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {[...overdueTasks, ...dueSoonTasks].slice(0, 6).map((task) => {
                const subject = subjectMap.get(task.subjectId);
                const due = getDueInfo(task.dueDate, task.completed);
                return (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-3 px-6 py-3.5 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                        <span>{subject ? subject.name : 'Unassigned'}</span>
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
                              ? 'text-red-600 font-medium'
                              : due.urgency === 'due-today'
                                ? 'text-amber-700 font-medium'
                                : ''
                          }`}
                        >
                          {due.relativeLabel}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      Mark Done
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Subject-by-Subject Breakdown Table */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Progress by Subject
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Completed vs. pending tasks across each course
          </p>
        </div>

        {subjects.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            No subjects available. Add a subject to view per-course metrics.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-500 whitespace-nowrap">
                  <th className="py-3 px-6">Subject</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Completed</th>
                  <th className="py-3 px-4 text-right">Pending</th>
                  <th className="py-3 px-6 min-w-[180px] w-56">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {subjects.map((subject) => {
                  const subjectTasks = tasks.filter(
                    (t) => t.subjectId === subject.id
                  );
                  const total = subjectTasks.length;
                  const done = subjectTasks.filter((t) => t.completed).length;
                  const pending = total - done;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                  const token = SUBJECT_COLOR_MAP[subject.color];

                  return (
                    <tr key={subject.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`h-2.5 w-2.5 rounded-sm shrink-0 ${token.swatchClass}`}
                            aria-hidden="true"
                          />
                          <div>
                            <div className="font-medium text-slate-900">
                              {subject.name}
                            </div>
                            {subject.code && (
                              <div className="text-xs text-slate-500">
                                {subject.code}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-700 tabular-nums">
                        {total}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-emerald-700 tabular-nums">
                        {done}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-700 tabular-nums">
                        {pending}
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-200 ${token.barClass}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-10 text-right font-mono text-xs font-medium text-slate-700 tabular-nums">
                            {pct}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
