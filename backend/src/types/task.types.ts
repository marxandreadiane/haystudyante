export interface TaskStatus {
  NOT_STARTED: 'NOT_STARTED';
  IN_PROGRESS: 'IN_PROGRESS';
  SUBMITTED: 'SUBMITTED';
  OVERDUE: 'OVERDUE';
}

export interface TaskSource {
  CANVAS: 'CANVAS';
  MANUAL: 'MANUAL';
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  dueDate: Date;
  courseId?: string;
  notes?: string;
  priority?: number;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  dueDate?: Date;
  status?: keyof TaskStatus;
  courseId?: string;
  notes?: string;
  priority?: number;
}

export interface TaskFilters {
  courseId?: string;
  status?: keyof TaskStatus;
  startDate?: Date;
  endDate?: Date;
  source?: keyof TaskSource;
}

export interface DashboardStats {
  dueToday: number;
  dueThisWeek: number;
  overdue: number;
  total: number;
}
