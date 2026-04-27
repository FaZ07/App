import { Task } from '../types';

const statusLabels: Record<Task['status'], string> = {
  todo: 'Todo',
  in_progress: 'In Progress',
  done: 'Done',
};

const priorityStyles: Record<Task['priority'], string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-red-100 text-red-700',
};

const statusStyles: Record<Task['status'], string> = {
  todo: 'bg-slate-100 text-slate-600',
  in_progress: 'bg-blue-100 text-blue-700',
  done: 'bg-green-100 text-green-700',
};

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
  onStatusChange: (id: number, status: Task['status']) => void;
}

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }: Props) {
  const isOverdue =
    task.due_date && task.status !== 'done' && new Date(task.due_date) < new Date();

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <h3
          className={`font-semibold text-slate-800 leading-snug ${
            task.status === 'done' ? 'line-through text-slate-400' : ''
          }`}
        >
          {task.title}
        </h3>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="text-slate-400 hover:text-indigo-600 p-1 rounded transition"
            title="Edit"
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="text-slate-400 hover:text-red-500 p-1 rounded transition"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>

      {task.description && (
        <p className="text-sm text-slate-500 line-clamp-2">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-2 mt-1">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${priorityStyles[task.priority]}`}>
          {task.priority}
        </span>

        {task.category_name && (
          <span
            className="text-xs font-medium px-2 py-0.5 rounded-full text-white"
            style={{ backgroundColor: task.category_color || '#6366f1' }}
          >
            {task.category_name}
          </span>
        )}

        {task.due_date && (
          <span className={`text-xs ${isOverdue ? 'text-red-600 font-semibold' : 'text-slate-400'}`}>
            {isOverdue ? '⚠️ ' : '📅 '}
            {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
      </div>

      <select
        value={task.status}
        onChange={(e) => onStatusChange(task.id, e.target.value as Task['status'])}
        className={`text-xs font-medium px-2 py-1 rounded-lg border-0 cursor-pointer w-fit mt-1 ${statusStyles[task.status]}`}
      >
        <option value="todo">Todo</option>
        <option value="in_progress">In Progress</option>
        <option value="done">Done</option>
      </select>
    </div>
  );
}
