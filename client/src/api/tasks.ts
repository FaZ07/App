import api from './client';
import { Task, TaskStats, TaskFilters, Category } from '../types';

export const tasksApi = {
  list: (filters?: TaskFilters) =>
    api.get<Task[]>('/tasks', { params: filters }).then((r) => r.data),

  stats: () => api.get<TaskStats>('/tasks/stats').then((r) => r.data),

  get: (id: number) => api.get<Task>(`/tasks/${id}`).then((r) => r.data),

  create: (data: Partial<Task>) => api.post<Task>('/tasks', data).then((r) => r.data),

  update: (id: number, data: Partial<Task>) =>
    api.patch<Task>(`/tasks/${id}`, data).then((r) => r.data),

  delete: (id: number) => api.delete(`/tasks/${id}`),
};

export const categoriesApi = {
  list: () => api.get<Category[]>('/categories').then((r) => r.data),

  create: (data: { name: string; color: string }) =>
    api.post<Category>('/categories', data).then((r) => r.data),

  update: (id: number, data: Partial<Category>) =>
    api.patch<Category>(`/categories/${id}`, data).then((r) => r.data),

  delete: (id: number) => api.delete(`/categories/${id}`),
};
