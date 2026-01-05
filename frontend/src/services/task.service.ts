import api from './api';
import {
  Task,
  CreateTaskDto,
  UpdateTaskDto,
  TaskFilters,
  DashboardStats,
} from '../types/task';

export const taskService = {
  async getTasks(filters?: TaskFilters): Promise<Task[]> {
    const response = await api.get<Task[]>('/tasks', { params: filters });
    return response.data;
  },

  async getTaskById(id: string): Promise<Task> {
    const response = await api.get<Task>(`/tasks/${id}`);
    return response.data;
  },

  async createTask(data: CreateTaskDto): Promise<Task> {
    const response = await api.post<Task>('/tasks', data);
    return response.data;
  },

  async updateTask(id: string, data: UpdateTaskDto): Promise<Task> {
    const response = await api.put<Task>(`/tasks/${id}`, data);
    return response.data;
  },

  async deleteTask(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const response = await api.get<DashboardStats>('/tasks/stats');
    return response.data;
  },

  async syncCanvasTasks(): Promise<{ success: boolean; synced: number }> {
    const response = await api.post<{ success: boolean; synced: number }>(
      '/tasks/sync'
    );
    return response.data;
  },

  async clearCanvasTasks(): Promise<{ success: boolean; deleted: number }> {
    const response = await api.delete<{ success: boolean; deleted: number }>(
      '/tasks/clear-canvas'
    );
    return response.data;
  },
};
