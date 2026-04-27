import { TaskStats } from '../types';

interface Props {
  stats: TaskStats;
}

export default function StatsBar({ stats }: Props) {
  const cards = [
    { label: 'Total', value: stats.total, color: 'bg-slate-100 text-slate-700' },
    { label: 'Todo', value: stats.todo, color: 'bg-slate-100 text-slate-600' },
    { label: 'In Progress', value: stats.in_progress, color: 'bg-blue-100 text-blue-700' },
    { label: 'Done', value: stats.done, color: 'bg-green-100 text-green-700' },
    { label: 'High Priority', value: stats.high_priority, color: 'bg-red-100 text-red-700' },
    { label: 'Overdue', value: stats.overdue, color: 'bg-orange-100 text-orange-700' },
  ];

  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
      {cards.map((c) => (
        <div key={c.label} className={`rounded-xl p-3 ${c.color} text-center`}>
          <div className="text-2xl font-bold">{c.value}</div>
          <div className="text-xs font-medium mt-0.5">{c.label}</div>
        </div>
      ))}
    </div>
  );
}
