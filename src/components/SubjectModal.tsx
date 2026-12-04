import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Subject, SubjectColor, SubjectFormValues } from '../types/study';
import { SUBJECT_COLOR_MAP } from '../utils/studyHelpers';

interface SubjectModalProps {
  isOpen: boolean;
  editingSubject: Subject | null;
  existingSubjects: Subject[];
  onSave: (values: {
    name: string;
    code: string;
    instructor: string;
    color: SubjectColor;
    weeklyGoalHours: number;
  }) => void;
  onClose: () => void;
}

const COLOR_OPTIONS: SubjectColor[] = [
  'blue',
  'purple',
  'indigo',
  'teal',
  'amber',
  'rose',
];

export function SubjectModal({
  isOpen,
  editingSubject,
  existingSubjects,
  onSave,
  onClose,
}: SubjectModalProps) {
  const [values, setValues] = useState<SubjectFormValues>({
    name: '',
    code: '',
    instructor: '',
    color: 'blue',
    weeklyGoalHours: '5',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof SubjectFormValues, string>>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingSubject) {
      setValues({
        name: editingSubject.name,
        code: editingSubject.code,
        instructor: editingSubject.instructor,
        color: editingSubject.color,
        weeklyGoalHours: String(editingSubject.weeklyGoalHours),
      });
    } else {
      setValues({
        name: '',
        code: '',
        instructor: '',
        color: 'blue',
        weeklyGoalHours: '5',
      });
    }
    setErrors({});
  }, [isOpen, editingSubject]);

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
    const nextErrors: Partial<Record<keyof SubjectFormValues, string>> = {};
    const trimmedName = values.name.trim();
    const trimmedCode = values.code.trim();
    const trimmedInstructor = values.instructor.trim();
    const hours = Number(values.weeklyGoalHours);

    if (!trimmedName) {
      nextErrors.name = 'Subject name is required.';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Subject name must be at least 2 characters.';
    } else if (trimmedName.length > 60) {
      nextErrors.name = 'Subject name cannot exceed 60 characters.';
    } else {
      const duplicate = existingSubjects.some(
        (s) =>
          s.id !== editingSubject?.id &&
          s.name.trim().toLowerCase() === trimmedName.toLowerCase()
      );
      if (duplicate) {
        nextErrors.name = 'A subject with this name already exists.';
      }
    }

    if (trimmedCode.length > 16) {
      nextErrors.code = 'Course code cannot exceed 16 characters.';
    }

    if (trimmedInstructor.length > 50) {
      nextErrors.instructor = 'Instructor name cannot exceed 50 characters.';
    }

    if (!values.weeklyGoalHours.trim() || Number.isNaN(hours)) {
      nextErrors.weeklyGoalHours = 'Enter a valid weekly hour target.';
    } else if (hours < 1 || hours > 60) {
      nextErrors.weeklyGoalHours = 'Weekly goal must be between 1 and 60 hours.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      name: values.name.trim(),
      code: values.code.trim(),
      instructor: values.instructor.trim(),
      color: values.color,
      weeklyGoalHours: Math.round(Number(values.weeklyGoalHours) * 10) / 10,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2
            id="subject-modal-title"
            className="font-display text-lg font-semibold text-slate-900"
          >
            {editingSubject ? 'Edit Subject' : 'Add Subject'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close subject dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="subject-name"
              className="block text-sm font-medium text-slate-700"
            >
              Subject Name <span className="text-red-600">*</span>
            </label>
            <input
              id="subject-name"
              type="text"
              value={values.name}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, name: e.target.value }));
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="e.g., Organic Chemistry"
              className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.name
                  ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500'
                  : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
              }`}
              autoFocus
            />
            {errors.name && (
              <p className="text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="subject-code"
                className="block text-sm font-medium text-slate-700"
              >
                Course Code
              </label>
              <input
                id="subject-code"
                type="text"
                value={values.code}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, code: e.target.value }));
                  if (errors.code) setErrors((prev) => ({ ...prev, code: undefined }));
                }}
                placeholder="e.g., CHEM 202"
                className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errors.code
                    ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500'
                    : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                }`}
              />
              {errors.code && (
                <p className="text-xs text-red-600">{errors.code}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="subject-hours"
                className="block text-sm font-medium text-slate-700"
              >
                Weekly Goal (Hours) <span className="text-red-600">*</span>
              </label>
              <input
                id="subject-hours"
                type="number"
                min={1}
                max={60}
                step={0.5}
                value={values.weeklyGoalHours}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, weeklyGoalHours: e.target.value }));
                  if (errors.weeklyGoalHours) {
                    setErrors((prev) => ({ ...prev, weeklyGoalHours: undefined }));
                  }
                }}
                className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
                  errors.weeklyGoalHours
                    ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500'
                    : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
                }`}
              />
              {errors.weeklyGoalHours && (
                <p className="text-xs text-red-600">{errors.weeklyGoalHours}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="subject-instructor"
              className="block text-sm font-medium text-slate-700"
            >
              Instructor
            </label>
            <input
              id="subject-instructor"
              type="text"
              value={values.instructor}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, instructor: e.target.value }));
                if (errors.instructor) {
                  setErrors((prev) => ({ ...prev, instructor: undefined }));
                }
              }}
              placeholder="e.g., Prof. Sarah Jenkins"
              className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.instructor
                  ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500'
                  : 'border-slate-200 focus:ring-blue-600/20 focus:border-blue-600'
              }`}
            />
            {errors.instructor && (
              <p className="text-xs text-red-600">{errors.instructor}</p>
            )}
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-slate-700">
              Accent Color
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {COLOR_OPTIONS.map((colorKey) => {
                const token = SUBJECT_COLOR_MAP[colorKey];
                const selected = values.color === colorKey;
                return (
                  <button
                    key={colorKey}
                    type="button"
                    onClick={() => setValues((prev) => ({ ...prev, color: colorKey }))}
                    aria-pressed={selected}
                    className={`flex items-center justify-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      selected
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`h-3 w-3 rounded-sm shrink-0 ${token.swatchClass}`}
                      aria-hidden="true"
                    />
                    <span className="capitalize">{colorKey}</span>
                  </button>
                );
              })}
            </div>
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
              {editingSubject ? 'Save Changes' : 'Create Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
