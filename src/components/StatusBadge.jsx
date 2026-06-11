export default function StatusBadge({ status }) {
  const map = {
    Open: 'bg-red-100 text-red-700 border-red-200',
    Investigating: 'bg-blue-100 text-blue-700 border-blue-200',
    Escalated: 'bg-orange-100 text-orange-700 border-orange-200',
    Resolved: 'bg-green-100 text-green-700 border-green-200',
    Healthy: 'bg-green-100 text-green-700 border-green-200',
    Warning: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    Critical: 'bg-red-100 text-red-700 border-red-200',
    Offline: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  const cls = map[status] || 'bg-slate-100 text-slate-600 border-slate-200';
  return (
    <span className={`inline-flex items-center border rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>
      {status}
    </span>
  );
}