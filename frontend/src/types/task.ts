export type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'SUBMITTED' | 'OVERDUE';
export type TaskSource = 'CANVAS' | 'MANUAL';

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  status: TaskStatus;
  source: TaskSource;
  notes?: string;
  priority: number;
  canvasId?: string;
  canvasUrl?: string;
  points?: number;
  courseId?: string;
  course?: Course;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Course {
  id: string;
  name: string;
  code?: string;
  color?: string;
  canvasId?: string;
  isEnabled?: boolean;
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  dueDate: string;
  courseId?: string;
  notes?: string;
  priority?: number;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  dueDate?: string;
  status?: TaskStatus;
  courseId?: string;
  notes?: string;
  priority?: number;
}

export interface TaskFilters {
  courseId?: string;
  status?: TaskStatus;
  source?: TaskSource;
  startDate?: string;
  endDate?: string;
}

export interface DashboardStats {
  dueToday: number;
  dueThisWeek: number;
  overdue: number;
  total: number;
}
