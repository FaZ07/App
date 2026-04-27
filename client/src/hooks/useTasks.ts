import { useState, useEffect, useCallback } from 'react';
import { Task, TaskFilters, TaskStats, Category } from '../types';
import { tasksApi, categoriesApi } from '../api/tasks';

export function useTasks(filters?: TaskFilters) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [taskData, statsData, catData] = await Promise.all([
        tasksApi.list(filters),
        tasksApi.stats(),
        categoriesApi.list(),
      ]);
      setTasks(taskData);
      setStats(statsData);
      setCategories(catData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load data';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [JSON.stringify(filters)]); // eslint-disable-line

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const createTask = useCallback(async (data: Partial<Task>) => {
    const task = await tasksApi.create(data);
    setTasks((prev) => [task, ...prev]);
    fetchAll(); // refresh stats
    return task;
  }, [fetchAll]);

  const updateTask = useCallback(async (id: number, data: Partial<Task>) => {
    const updated = await tasksApi.update(id, data);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    fetchAll();
    return updated;
  }, [fetchAll]);

  const deleteTask = useCallback(async (id: number) => {
    await tasksApi.delete(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    fetchAll();
  }, [fetchAll]);

  return { tasks, stats, categories, isLoading, error, createTask, updateTask, deleteTask, refresh: fetchAll };
}
