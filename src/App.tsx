import { useEffect, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { DashboardView } from './components/DashboardView';
import { ProgressView } from './components/ProgressView';
import { Sidebar } from './components/Sidebar';
import { SubjectModal } from './components/SubjectModal';
import { SubjectsView } from './components/SubjectsView';
import { TaskModal } from './components/TaskModal';
import { TasksView } from './components/TasksView';
import type {
  AppView,
  StudyTask,
  Subject,
  SubjectColor,
  TaskPriority,
} from './types/study';
import {
  loadStudyData,
  resetToStarterData,
  saveSubjects,
  saveTasks,
} from './utils/storage';
import { generateId } from './utils/studyHelpers';

type ConfirmState =
  | { type: 'delete-subject'; subject: Subject; linkedTaskCount: number }
  | { type: 'delete-task'; task: StudyTask }
  | { type: 'reset-sample' }
  | null;

const VIEW_HEADERS: Record<AppView, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of your subjects, upcoming deadlines, and study progress',
  },
  subjects: {
    title: 'Subjects',
    subtitle: 'Organize your active courses, weekly study targets, and instructors',
  },
  tasks: {
    title: 'Study Tasks',
    subtitle: 'Manage assignments, priorities, deadlines, and completion status',
  },
  progress: {
    title: 'Progress Tracking',
    subtitle: 'Monitor task completion across subjects, priorities, and due dates',
  },
};

export function App() {
  const [initialData] = useState(() => loadStudyData());
  const [subjects, setSubjects] = useState<Subject[]>(initialData.subjects);
  const [tasks, setTasks] = useState<StudyTask[]>(initialData.tasks);
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [taskSubjectFilter, setTaskSubjectFilter] = useState<string | undefined>(
    undefined
  );
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Subject modal state
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  // Task modal state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [defaultTaskSubjectId, setDefaultTaskSubjectId] = useState<string | undefined>(
    undefined
  );

  // Confirmation modal state
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);

  useEffect(() => {
    saveSubjects(subjects);
  }, [subjects]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const completedTasksCount = tasks.filter((t) => t.completed).length;

  // Subject CRUD handlers
  const openAddSubjectModal = () => {
    setEditingSubject(null);
    setIsSubjectModalOpen(true);
  };

  const openEditSubjectModal = (subject: Subject) => {
    setEditingSubject(subject);
    setIsSubjectModalOpen(true);
  };

  const handleSaveSubject = (values: {
    name: string;
    code: string;
    instructor: string;
    color: SubjectColor;
    weeklyGoalHours: number;
  }) => {
    if (editingSubject) {
      setSubjects((prev) =>
        prev.map((item) =>
          item.id === editingSubject.id ? { ...item, ...values } : item
        )
      );
    } else {
      const newSubject: Subject = {
        id: generateId('subj'),
        ...values,
        createdAt: new Date().toISOString(),
      };
      setSubjects((prev) => [...prev, newSubject]);
    }
    setIsSubjectModalOpen(false);
    setEditingSubject(null);
  };

  const handleRequestDeleteSubject = (subject: Subject) => {
    const linkedTaskCount = tasks.filter((t) => t.subjectId === subject.id).length;
    setConfirmState({ type: 'delete-subject', subject, linkedTaskCount });
  };

  // Task CRUD handlers
  const openAddTaskModal = (subjectId?: string) => {
    setEditingTask(null);
    setDefaultTaskSubjectId(subjectId);
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (task: StudyTask) => {
    setEditingTask(task);
    setDefaultTaskSubjectId(undefined);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = (values: {
    title: string;
    subjectId: string;
    description: string;
    priority: TaskPriority;
    dueDate: string;
  }) => {
    if (editingTask) {
      setTasks((prev) =>
        prev.map((item) =>
          item.id === editingTask.id ? { ...item, ...values } : item
        )
      );
    } else {
      const newTask: StudyTask = {
        id: generateId('task'),
        ...values,
        completed: false,
        completedAt: null,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
    }
    setIsTaskModalOpen(false);
    setEditingTask(null);
    setDefaultTaskSubjectId(undefined);
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const nextCompleted = !task.completed;
        return {
          ...task,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : null,
        };
      })
    );
  };

  const handleRequestDeleteTask = (task: StudyTask) => {
    setConfirmState({ type: 'delete-task', task });
  };

  // Confirmation execution
  const handleConfirmAction = () => {
    if (!confirmState) return;

    if (confirmState.type === 'delete-subject') {
      const targetId = confirmState.subject.id;
      setSubjects((prev) => prev.filter((s) => s.id !== targetId));
      setTasks((prev) => prev.filter((t) => t.subjectId !== targetId));
      if (taskSubjectFilter === targetId) {
        setTaskSubjectFilter(undefined);
      }
    } else if (confirmState.type === 'delete-task') {
      const targetId = confirmState.task.id;
      setTasks((prev) => prev.filter((t) => t.id !== targetId));
    } else if (confirmState.type === 'reset-sample') {
      const starter = resetToStarterData();
      setSubjects(starter.subjects);
      setTasks(starter.tasks);
      setTaskSubjectFilter(undefined);
    }

    setConfirmState(null);
  };

  const headerMeta = VIEW_HEADERS[activeView];

  const getConfirmProps = () => {
    if (!confirmState) {
      return {
        isOpen: false,
        title: '',
        message: '',
        confirmLabel: 'Confirm',
        tone: 'danger' as const,
      };
    }
    if (confirmState.type === 'delete-subject') {
      const extra =
        confirmState.linkedTaskCount > 0
          ? ` This will also permanently delete ${confirmState.linkedTaskCount} associated study ${
              confirmState.linkedTaskCount === 1 ? 'task' : 'tasks'
            }.`
          : '';
      return {
        isOpen: true,
        title: `Delete "${confirmState.subject.name}"?`,
        message: `Are you sure you want to remove this subject?${extra} This action cannot be undone.`,
        confirmLabel: 'Delete Subject',
        tone: 'danger' as const,
      };
    }
    if (confirmState.type === 'delete-task') {
      return {
        isOpen: true,
        title: 'Delete study task?',
        message: `Are you sure you want to delete "${confirmState.task.title}"? This action cannot be undone.`,
        confirmLabel: 'Delete Task',
        tone: 'danger' as const,
      };
    }
    return {
      isOpen: true,
      title: 'Restore sample study data?',
      message:
        'This will replace your current subjects and tasks with the starter sample schedule.',
      confirmLabel: 'Restore Data',
      tone: 'primary' as const,
    };
  };

  const confirmProps = getConfirmProps();

  const handleViewSubjectTasks = (subjectId: string) => {
    setTaskSubjectFilter(subjectId);
    setActiveView('tasks');
  };

  const handleSelectView = (view: AppView) => {
    if (view !== 'tasks') {
      setTaskSubjectFilter(undefined);
    }
    setActiveView(view);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        totalTasks={tasks.length}
        completedTasks={completedTasksCount}
        totalSubjects={subjects.length}
        onRequestResetSample={() => {
          setIsMobileSidebarOpen(false);
          setConfirmState({ type: 'reset-sample' });
        }}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 truncate">
                {headerMeta.title}
              </h1>
              <p className="hidden sm:block text-xs text-slate-500 truncate">
                {headerMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeView === 'subjects' ? (
              <button
                type="button"
                onClick={openAddSubjectModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Subject</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAddTaskModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Task</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          {activeView === 'dashboard' && (
            <DashboardView
              subjects={subjects}
              tasks={tasks}
              onNavigate={handleSelectView}
              onViewSubjectTasks={handleViewSubjectTasks}
              onToggleTask={handleToggleTask}
              onAddTask={() => openAddTaskModal()}
              onEditTask={openEditTaskModal}
              onDeleteTask={handleRequestDeleteTask}
              onAddSubject={openAddSubjectModal}
            />
          )}

          {activeView === 'subjects' && (
            <SubjectsView
              subjects={subjects}
              tasks={tasks}
              onAddSubject={openAddSubjectModal}
              onEditSubject={openEditSubjectModal}
              onDeleteSubject={handleRequestDeleteSubject}
              onAddTaskForSubject={(subjectId) => openAddTaskModal(subjectId)}
              onViewSubjectTasks={handleViewSubjectTasks}
            />
          )}

          {activeView === 'tasks' && (
            <TasksView
              tasks={tasks}
              subjects={subjects}
              initialSubjectFilter={taskSubjectFilter}
              onClearInitialSubjectFilter={() => setTaskSubjectFilter(undefined)}
              onAddTask={() => openAddTaskModal(taskSubjectFilter)}
              onEditTask={openEditTaskModal}
              onDeleteTask={handleRequestDeleteTask}
              onToggleTask={handleToggleTask}
            />
          )}

          {activeView === 'progress' && (
            <ProgressView
              subjects={subjects}
              tasks={tasks}
              onToggleTask={handleToggleTask}
              onAddTask={() => openAddTaskModal()}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <SubjectModal
        isOpen={isSubjectModalOpen}
        editingSubject={editingSubject}
        existingSubjects={subjects}
        onSave={handleSaveSubject}
        onClose={() => {
          setIsSubjectModalOpen(false);
          setEditingSubject(null);
        }}
      />

      <TaskModal
        isOpen={isTaskModalOpen}
        editingTask={editingTask}
        subjects={subjects}
        defaultSubjectId={defaultTaskSubjectId}
        onSave={handleSaveTask}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
          setDefaultTaskSubjectId(undefined);
        }}
        onCreateSubjectFirst={() => {
          setIsTaskModalOpen(false);
          setActiveView('subjects');
          openAddSubjectModal();
        }}
      />

      <ConfirmModal
        isOpen={confirmProps.isOpen}
        title={confirmProps.title}
        message={confirmProps.message}
        confirmLabel={confirmProps.confirmLabel}
        tone={confirmProps.tone}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}

export default App;
