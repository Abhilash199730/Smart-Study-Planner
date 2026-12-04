import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { StudyTask, Subject } from '../types/study';
import { SUBJECT_COLOR_MAP } from '../utils/studyHelpers';

interface SubjectsViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  onAddSubject: () => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subject: Subject) => void;
  onAddTaskForSubject: (subjectId: string) => void;
  onViewSubjectTasks: (subjectId: string) => void;
}

export function SubjectsView({
  subjects,
  tasks,
  onAddSubject,
  onEditSubject,
  onDeleteSubject,
  onAddTaskForSubject,
  onViewSubjectTasks,
}: SubjectsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.instructor.toLowerCase().includes(q)
    );
  }, [subjects, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subjects by name, code, or instructor..."
            aria-label="Search subjects"
            className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>

        <button
          type="button"
          onClick={onAddSubject}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Subject</span>
        </button>
      </div>

      {/* Empty States or Subject Grid */}
      {subjects.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <BookOpen className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-slate-900">
              No subjects added yet
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Add your courses or exam topics to organize study tasks, weekly targets, and completion rates.
            </p>
          </div>
          <button
            type="button"
            onClick={onAddSubject}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Create First Subject</span>
          </button>
        </div>
      ) : filteredSubjects.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-8 text-center space-y-3">
          <p className="text-sm text-slate-600">
            No subjects match <span className="font-medium text-slate-900">"{searchQuery}"</span>.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSubjects.map((subject) => {
            const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
            const completedCount = subjectTasks.filter((t) => t.completed).length;
            const pendingCount = subjectTasks.length - completedCount;
            const pct =
              subjectTasks.length > 0
                ? Math.round((completedCount / subjectTasks.length) * 100)
                : 0;
            const token = SUBJECT_COLOR_MAP[subject.color];

            return (
              <article
                key={subject.id}
                className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`mt-1.5 h-3 w-3 rounded-sm shrink-0 ${token.swatchClass}`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-semibold text-slate-900 truncate">
                          {subject.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          {subject.code && <span>{subject.code}</span>}
                          {subject.code && subject.instructor && (
                            <span aria-hidden="true">·</span>
                          )}
                          {subject.instructor && <span>{subject.instructor}</span>}
                          {(subject.code || subject.instructor) && (
                            <span aria-hidden="true">·</span>
                          )}
                          <span className="tabular-nums">
                            {subject.weeklyGoalHours}h / week target
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditSubject(subject)}
                        aria-label={`Edit ${subject.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSubject(subject)}
                        aria-label={`Delete ${subject.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 tabular-nums">
                      {completedCount} completed · {pendingCount} pending
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${token.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="pt-1 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onViewSubjectTasks(subject.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
                    >
                      <span>View tasks ({subjectTasks.length})</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddTaskForSubject(subject.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add task</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
