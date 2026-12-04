import { useEffect, useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import type { StudyTask, Subject, TaskFormValues, TaskPriority } from '../types/study';
import { getTodayISO, parseLocalDate } from '../utils/studyHelpers';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: StudyTask | null;
  subjects: Subject[];
  defaultSubjectId?: string;
  onSave: (values: {
    title: string;
    subjectId: string;
    description: string;
    priority: TaskPriority;
    dueDate: string;
  }) => void;
  onClose: () => void;
  onCreateSubjectFirst: () => void;
}

const PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];

export function TaskModal({
  isOpen,
  editingTask,
  subjects,
  defaultSubjectId,
  onSave,
  onClose,
  onCreateSubjectFirst,
}: TaskModalProps) {
  const [values, setValues] = useState<TaskFormValues>({
    title: '',
    subjectId: '',
    description: '',
    priority: 'Medium',
    dueDate: getTodayISO(),
  });
  const [errors, setErrors] = useState<Partial<Record<keyof TaskFormValues, string>>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setValues({
        title: editingTask.title,
        subjectId: editingTask.subjectId,
        description: editingTask.description,
        priority: editingTask.priority,
        dueDate: editingTask.dueDate,
      });
    } else {
      const initialSubjectId =
        defaultSubjectId && subjects.some((s) => s.id === defaultSubjectId)
          ? defaultSubjectId
          : subjects[0]?.id ?? '';
      setValues({
        title: '',
        subjectId: initialSubjectId,
        description: '',
        priority: 'Medium',
        dueDate: getTodayISO(),
      });
    }
    setErrors({});
  }, [isOpen, editingTask, subjects, defaultSubjectId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof TaskFormValues, string>> = {};
    const trimmedTitle = values.title.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Task title is required.';
    } else if (trimmedTitle.length < 2) {
      nextErrors.title = 'Task title must be at least 2 characters.';
    } else if (trimmedTitle.length > 100) {
      nextErrors.title = 'Task title cannot exceed 100 characters.';
    }

    if (!values.subjectId || !subjects.some((s) => s.id === values.subjectId)) {
      nextErrors.subjectId = 'Please select a subject.';
    }

    if (!values.dueDate || !parseLocalDate(values.dueDate)) {
      nextErrors.dueDate = 'Please choose a valid due date.';
    }

    if (values.description.trim().length > 500) {
      nextErrors.description = 'Description cannot exceed 500 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      title: values.title.trim(),
      subjectId: values.subjectId,
      description: values.description.trim(),
      priority: values.priority,
      dueDate: values.dueDate,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2
            id="task-modal-title"
            className="font-display text-lg font-semibold text-slate-900"
          >
            {editingTask ? 'Edit Study Task' : 'Add Study Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {subjects.length === 0 ? (
          <div className="p-6 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <BookOpen className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Add a subject first
              </h3>
              <p className="text-sm text-slate-600 max-w-sm mx-auto">
                Every study task belongs to a subject. Create your first subject to organize deadlines and progress.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onCreateSubjectFirst}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                Create Subject
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="task-title"
                className="block text-sm font-medium text-slate-700"
              >
                Task Title <span className="text-red-600">*</span>
              </label>
              <input
                id="task-title"
                type="text"
                value={values.title}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, title: e.target.value }));
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                placeholder="e.g., Complete Chapter 4 practice problems"
                className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errors.title
                    ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500'
                    : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                }`}
                autoFocus
              />
              {errors.title && (
                <p className="text-xs text-red-600">{errors.title}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="task-subject"
                  className="block text-sm font-medium text-slate-700"
                >
                  Subject <span className="text-red-600">*</span>
                </label>
                <select
                  id="task-subject"
                  value={values.subjectId}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, subjectId: e.target.value }));
                    if (errors.subjectId) {
                      setErrors((prev) => ({ ...prev, subjectId: undefined }));
                    }
                  }}
                  className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 ${
                    errors.subjectId
                      ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500'
                      : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                  }`}
                >
                  {subjects.map((subj) => (
                    <option key={subj.id} value={subj.id}>
                      {subj.code ? `${subj.code} — ${subj.name}` : subj.name}
                    </option>
                  ))}
                </select>
                {errors.subjectId && (
                  <p className="text-xs text-red-600">{errors.subjectId}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="task-due-date"
                  className="block text-sm font-medium text-slate-700"
                >
                  Due Date <span className="text-red-600">*</span>
                </label>
                <input
                  id="task-due-date"
                  type="date"
                  value={values.dueDate}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, dueDate: e.target.value }));
                    if (errors.dueDate) {
                      setErrors((prev) => ({ ...prev, dueDate: undefined }));
                    }
                  }}
                  className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
                    errors.dueDate
                      ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500'
                      : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                  }`}
                />
                {errors.dueDate && (
                  <p className="text-xs text-red-600">{errors.dueDate}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-700">
                Priority <span className="text-red-600">*</span>
              </span>
              <div className="grid grid-cols-3 gap-2 p-1 rounded-lg bg-slate-100">
                {PRIORITIES.map((level) => {
                  const active = values.priority === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setValues((prev) => ({ ...prev, priority: level }))}
                      aria-pressed={active}
                      className={`py-1.5 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? level === 'High'
                            ? 'bg-white text-red-700 shadow-sm'
                            : level === 'Medium'
                              ? 'bg-white text-amber-700 shadow-sm'
                              : 'bg-white text-blue-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="task-description"
                  className="block text-sm font-medium text-slate-700"
                >
                  Description
                </label>
                <span className="text-xs text-slate-400 tabular-nums">
                  {values.description.length}/500
                </span>
              </div>
              <textarea
                id="task-description"
                rows={3}
                value={values.description}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, description: e.target.value }));
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: undefined }));
                  }
                }}
                placeholder="Add reading pages, deliverables, or exam topics..."
                className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 resize-y ${
                  errors.description
                    ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500'
                    : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                }`}
              />
              {errors.description && (
                <p className="text-xs text-red-600">{errors.description}</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                {editingTask ? 'Save Changes' : 'Add Task'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
