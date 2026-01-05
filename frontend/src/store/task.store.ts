import { create } from 'zustand';
import { Task, TaskFilters } from '../types/task';

interface TaskState {
  tasks: Task[];
  filters: TaskFilters;
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, task: Task) => void;
  removeTask: (id: string) => void;
  setFilters: (filters: TaskFilters) => void;
  clearFilters: () => void;
}

export const useTaskStore = create<TaskState>((set) => ({
  tasks: [],
  filters: {},

  setTasks: (tasks) => set({ tasks }),

  addTask: (task) =>
    set((state) => ({
      tasks: [...state.tasks, task],
    })),

  updateTask: (id, task) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? task : t)),
    })),

  removeTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
    })),

  setFilters: (filters) => set({ filters }),

  clearFilters: () => set({ filters: {} }),
}));
