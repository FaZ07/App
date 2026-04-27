export interface User {
  id: number;
  email: string;
  name: string;
}

export interface Task {
  id: number;
  user_id: number;
  category_id: number | null;
  category_name: string | null;
  category_color: string | null;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  user_id: number;
  name: string;
  color: string;
  created_at: string;
}

export interface TaskStats {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
  high_priority: number;
  overdue: number;
}

export interface TaskFilters {
  status?: Task['status'];
  priority?: Task['priority'];
  category_id?: number;
}
