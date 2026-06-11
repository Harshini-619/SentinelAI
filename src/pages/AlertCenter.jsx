import { useState, useMemo } from 'react';
import { Search, Bell, ArrowLeft } from 'lucide-react';
import { generateAlerts } from '../lib/sentinelData';
import SeverityBadge from '../components/SeverityBadge';
import StatusBadge from '../components/StatusBadge';

const initialAlerts = generateAlerts();

function AlertDetail({ alert, onClose, onUpdateStatus }) {
  return (
    <div className="fixed inset-0 z-50 bg-white md:flex md:items-center md:justify-center md:bg-black/40 md:p-4">
      <div className="bg-white w-full h-full md:h-auto md:rounded-xl md:border md:border-slate-200 md:shadow-2xl md:max-w-xl md:max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 flex-shrink-0" style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex items-center justify-center w-10 h-10 -ml-2 rounded-full hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
            <Bell className="w-5 h-5 text-slate-500" />
            <h3 className="font-semibold text-slate-900 text-sm">{alert.id}</h3>
            <SeverityBadge severity={alert.severity} />
          </div>
          <button onClick={onClose} className="hidden md:block text-slate-400 hover:text-slate-600 text-lg font-bold px-2">×</button>
        </div>
        {/* Body */}
        <div className="p-5 space-y-4 flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            {[['Threat Type', alert.threatType], ['Status', null], ['Source', alert.source], ['Region', alert.region], ['Risk Score', alert.riskScore], ['Timestamp', new Date(alert.timestamp).toLocaleString()]].map(([k, v]) => (
              <div key={k}>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1">{k}</div>
                {k === 'Status' ? <StatusBadge status={alert.status} /> : <div className="text-sm text-slate-700 font-medium">{v}</div>}
              </div>
            ))}
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Description</div>
            <p className="text-sm text-slate-700">{alert.description}</p>
          </div>
        </div>
        {/* Actions */}
        <div className="flex flex-wrap gap-2 px-5 py-4 border-t border-slate-100 flex-shrink-0" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
          {alert.status === 'Open' && <button onClick={() => onUpdateStatus(alert.id, 'Investigating')} className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium min-h-[44px]">Mark as Investigating</button>}
          {alert.status === 'Investigating' && <button onClick={() => onUpdateStatus(alert.id, 'Escalated')} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium min-h-[44px]">Escalate</button>}
          {alert.status !== 'Resolved' && <button onClick={() => onUpdateStatus(alert.id, 'Resolved')} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium min-h-[44px]">Mark Resolved</button>}
          <button onClick={onClose} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-lg text-sm font-medium ml-auto min-h-[44px]">Close</button>
        </div>
      </div>
    </div>
  );
}

export default function AlertCenter() {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('All');
  const [status, setStatus] = useState('All');
  const [sortBy, setSortBy] = useState('timestamp');
  const [sortDir, setSortDir] = useState('desc');
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 12;

  const filtered = useMemo(() => {
    return alerts
      .filter(a =>
        (severity === 'All' || a.severity === severity) &&
        (status === 'All' || a.status === status) &&
        (a.id.toLowerCase().includes(search.toLowerCase()) ||
         a.threatType.toLowerCase().includes(search.toLowerCase()) ||
         a.source.toLowerCase().includes(search.toLowerCase()))
      )
      .sort((a, b) => {
        const v = sortBy === 'timestamp' ? new Date(a.timestamp) - new Date(b.timestamp)
          : sortBy === 'riskScore' ? a.riskScore - b.riskScore
          : 0;
        return sortDir === 'desc' ? -v : v;
      });
  }, [alerts, search, severity, status, sortBy, sortDir]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  function updateStatus(id, newStatus) {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
    if (selected?.id === id) setSelected(prev => ({ ...prev, status: newStatus }));
  }

  function toggleSort(col) {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('desc'); }
  }

  const SortIcon = ({ col }) => (
    <span className="text-slate-300 ml-1">{sortBy === col ? (sortDir === 'desc' ? '↓' : '↑') : '↕'}</span>
  );

  const counts = {
    Open: alerts.filter(a => a.status === 'Open').length,
    Investigating: alerts.filter(a => a.status === 'Investigating').length,
    Escalated: alerts.filter(a => a.status === 'Escalated').length,
    Resolved: alerts.filter(a => a.status === 'Resolved').length,
  };

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Security Alert Center</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage, investigate, and resolve security alerts</p>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Open', count: counts.Open, color: 'red' },
          { label: 'Investigating', count: counts.Investigating, color: 'blue' },
          { label: 'Escalated', count: counts.Escalated, color: 'orange' },
          { label: 'Resolved', count: counts.Resolved, color: 'green' },
        ].map(s => (
          <button
            key={s.label}
            onClick={() => { setStatus(status === s.label ? 'All' : s.label); setPage(1); }}
            className={`bg-white rounded-xl border p-4 shadow-sm text-center transition-all hover:shadow-md min-h-[70px] ${status === s.label ? 'border-blue-400 ring-1 ring-blue-400' : 'border-slate-200'}`}
          >
            <div className={`text-2xl font-bold ${s.color === 'red' ? 'text-red-600' : s.color === 'blue' ? 'text-blue-600' : s.color === 'orange' ? 'text-orange-600' : 'text-green-600'}`}>{s.count}</div>
            <div className="text-sm text-slate-500 mt-1">{s.label}</div>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-40">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search alerts..."
              className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px]"
            />
          </div>
          <select value={severity} onChange={e => { setSeverity(e.target.value); setPage(1); }} className="border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none min-h-[44px]">
            {['All', 'Critical', 'High', 'Medium', 'Low'].map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} className="border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none min-h-[44px]">
            {['All', 'Open', 'Investigating', 'Escalated', 'Resolved'].map(s => <option key={s}>{s}</option>)}
          </select>
          <span className="text-sm text-slate-500">{filtered.length} alerts</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th onClick={() => toggleSort('timestamp')} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase cursor-pointer hover:text-slate-700">Timestamp <SortIcon col="timestamp" /></th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Alert ID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Threat Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Severity</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Source</th>
                <th onClick={() => toggleSort('riskScore')} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase cursor-pointer hover:text-slate-700 hidden md:table-cell">Risk <SortIcon col="riskScore" /></th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paged.map(alert => (
                <tr key={alert.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-sm text-slate-500 whitespace-nowrap">{new Date(alert.timestamp).toLocaleString()}</td>
                  <td className="px-4 py-3 font-mono text-sm text-slate-700">{alert.id}</td>
                  <td className="px-4 py-3 text-slate-700 font-medium text-sm">{alert.threatType}</td>
                  <td className="px-4 py-3"><SeverityBadge severity={alert.severity} /></td>
                  <td className="px-4 py-3 text-sm text-slate-600 hidden md:table-cell">{alert.source}</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`text-sm font-bold ${alert.riskScore >= 85 ? 'text-red-600' : alert.riskScore >= 65 ? 'text-orange-600' : 'text-yellow-600'}`}>{alert.riskScore}</span>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={alert.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 flex-wrap">
                      <button onClick={() => setSelected(alert)} className="text-sm text-blue-600 hover:text-blue-700 font-medium py-1.5 px-2 min-h-[36px] min-w-[44px] rounded hover:bg-blue-50">View</button>
                      {alert.status === 'Open' && <button onClick={() => updateStatus(alert.id, 'Investigating')} className="text-sm text-orange-600 hover:text-orange-700 font-medium py-1.5 px-2 min-h-[36px] rounded hover:bg-orange-50 hidden md:inline-flex">Investigate</button>}
                      {alert.status === 'Investigating' && <button onClick={() => updateStatus(alert.id, 'Escalated')} className="text-sm text-red-600 hover:text-red-700 font-medium py-1.5 px-2 min-h-[36px] rounded hover:bg-red-50 hidden md:inline-flex">Escalate</button>}
                      {alert.status !== 'Resolved' && <button onClick={() => updateStatus(alert.id, 'Resolved')} className="text-sm text-green-600 hover:text-green-700 font-medium py-1.5 px-2 min-h-[36px] rounded hover:bg-green-50 hidden md:inline-flex">Close</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
          <span className="text-sm text-slate-500">Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}</span>
          <div className="flex gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 text-sm border border-slate-200 rounded min-h-[40px] disabled:opacity-40 hover:bg-slate-50">Prev</button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-4 py-2 text-sm border border-slate-200 rounded min-h-[40px] disabled:opacity-40 hover:bg-slate-50">Next</button>
          </div>
        </div>
      </div>

      {selected && (
        <AlertDetail
          alert={selected}
          onClose={() => setSelected(null)}
          onUpdateStatus={updateStatus}
        />
      )}
    </div>
  );
}