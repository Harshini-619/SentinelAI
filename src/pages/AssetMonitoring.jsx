import { useState, useMemo } from 'react';
import { Search, Server, Database, HardDrive, Globe, User, Box, ArrowLeft } from 'lucide-react';
import { generateAssets } from '../lib/sentinelData';
import SeverityBadge from '../components/SeverityBadge';
import StatusBadge from '../components/StatusBadge';

const assets = generateAssets();

const TYPE_ICONS = {
  'Virtual Machine': Server,
  'Container': Box,
  'Database': Database,
  'Storage Bucket': HardDrive,
  'API Gateway': Globe,
  'Identity Service': User,
};

function AssetDetail({ asset, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-white md:flex md:items-center md:justify-center md:bg-black/40 md:p-4">
      <div className="bg-white w-full h-full md:h-auto md:rounded-xl md:border md:border-slate-200 md:shadow-2xl md:max-w-xl overflow-y-auto flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 flex-shrink-0" style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="flex items-center justify-center w-10 h-10 -ml-2 rounded-full hover:bg-slate-100 transition-colors">
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
            <h3 className="font-semibold text-slate-900">Asset Details</h3>
          </div>
          <button onClick={onClose} className="hidden md:block text-slate-400 hover:text-slate-600 text-lg font-bold px-2">×</button>
        </div>
        <div className="p-5 space-y-4 flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            {[
              ['Asset Name', asset.name],
              ['Type', asset.type],
              ['Owner', asset.owner],
              ['Region', asset.region],
              ['Status', null],
              ['Risk Score', null],
              ['Open Alerts', asset.openAlerts],
              ['Last Activity', new Date(asset.lastActivity).toLocaleString()],
            ].map(([label, val]) => (
              <div key={label}>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{label}</div>
                {label === 'Status' ? <StatusBadge status={asset.status} /> :
                 label === 'Risk Score' ? (
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-slate-100 rounded-full h-2">
                      <div className="h-2 rounded-full" style={{ width: `${asset.riskScore}%`, background: asset.riskScore >= 75 ? '#DC2626' : asset.riskScore >= 45 ? '#F59E0B' : '#16A34A' }} />
                    </div>
                    <span className="text-sm font-bold text-slate-900">{asset.riskScore}</span>
                  </div>
                 ) : (
                  <div className="text-sm text-slate-700 font-medium">{val}</div>
                 )}
              </div>
            ))}
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Tags</div>
            <div className="flex flex-wrap gap-2">
              {asset.tags.map(t => (
                <span key={t} className="bg-slate-100 text-slate-600 border border-slate-200 rounded-full px-2.5 py-0.5 text-sm">{t}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="px-5 py-4 border-t border-slate-100 flex justify-end flex-shrink-0" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
          <button onClick={onClose} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-lg text-sm font-medium min-h-[44px]">Close</button>
        </div>
      </div>
    </div>
  );
}

export default function AssetMonitoring() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('riskScore');
  const [sortDir, setSortDir] = useState('desc');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 15;

  const types = ['All', ...Array.from(new Set(assets.map(a => a.type)))];
  const statuses = ['All', 'Healthy', 'Warning', 'Critical', 'Offline'];

  const filtered = useMemo(() => {
    return assets
      .filter(a =>
        (typeFilter === 'All' || a.type === typeFilter) &&
        (statusFilter === 'All' || a.status === statusFilter) &&
        (a.name.toLowerCase().includes(search.toLowerCase()) || a.owner.toLowerCase().includes(search.toLowerCase()))
      )
      .sort((a, b) => {
        const v = sortBy === 'riskScore' ? a.riskScore - b.riskScore
          : sortBy === 'name' ? a.name.localeCompare(b.name)
          : sortBy === 'openAlerts' ? a.openAlerts - b.openAlerts : 0;
        return sortDir === 'desc' ? -v : v;
      });
  }, [search, typeFilter, statusFilter, sortBy, sortDir]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  function toggleSort(col) {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('desc'); }
  }

  const SortIcon = ({ col }) => (
    <span className="text-slate-300 ml-1">{sortBy === col ? (sortDir === 'desc' ? '↓' : '↑') : '↕'}</span>
  );

  const summaryStats = {
    critical: assets.filter(a => a.status === 'Critical').length,
    warning: assets.filter(a => a.status === 'Warning').length,
    healthy: assets.filter(a => a.status === 'Healthy').length,
    offline: assets.filter(a => a.status === 'Offline').length,
  };

  return (
    <div className="p-6 space-y-6">
      {selectedAsset && <AssetDetail asset={selectedAsset} onClose={() => setSelectedAsset(null)} />}

      <div>
        <h1 className="text-xl font-bold text-slate-900">Cloud Asset Monitoring</h1>
        <p className="text-sm text-slate-500 mt-0.5">Monitor and assess risk across all cloud infrastructure</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Critical Assets', value: summaryStats.critical, color: 'red' },
          { label: 'Warning Assets', value: summaryStats.warning, color: 'yellow' },
          { label: 'Healthy Assets', value: summaryStats.healthy, color: 'green' },
          { label: 'Offline Assets', value: summaryStats.offline, color: 'slate' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm text-center">
            <div className={`text-2xl font-bold ${s.color === 'red' ? 'text-red-600' : s.color === 'yellow' ? 'text-yellow-600' : s.color === 'green' ? 'text-green-600' : 'text-slate-600'}`}>
              {s.value}
            </div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search assets or owners..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={typeFilter}
            onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {types.map(t => <option key={t}>{t}</option>)}
          </select>
          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
          <span className="text-sm text-slate-500">{filtered.length} assets</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th onClick={() => toggleSort('name')} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase cursor-pointer hover:text-slate-700">
                  Asset Name <SortIcon col="name" />
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Owner</th>
                <th onClick={() => toggleSort('riskScore')} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase cursor-pointer hover:text-slate-700">
                  Risk Score <SortIcon col="riskScore" />
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th onClick={() => toggleSort('openAlerts')} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase cursor-pointer hover:text-slate-700">
                  Open Alerts <SortIcon col="openAlerts" />
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Region</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paged.map(asset => {
                const Icon = TYPE_ICONS[asset.type] || Server;
                return (
                  <tr key={asset.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="font-medium text-slate-900">{asset.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-xs">{asset.type}</td>
                    <td className="px-4 py-3 text-slate-600 text-xs">{asset.owner}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-100 rounded-full h-1.5">
                          <div
                            className="h-1.5 rounded-full"
                            style={{ width: `${asset.riskScore}%`, background: asset.riskScore >= 75 ? '#DC2626' : asset.riskScore >= 45 ? '#F59E0B' : '#16A34A' }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-700">{asset.riskScore}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={asset.status} /></td>
                    <td className="px-4 py-3">
                      {asset.openAlerts > 0 ? (
                        <span className="bg-red-100 text-red-700 border border-red-200 rounded-full px-2 py-0.5 text-xs font-medium">{asset.openAlerts}</span>
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{asset.region}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelectedAsset(asset)} className="text-sm text-blue-600 hover:text-blue-700 font-medium py-1.5 px-2 min-h-[40px] rounded hover:bg-blue-50">View</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
          <span className="text-xs text-slate-500">Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}</span>
          <div className="flex gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 text-xs border border-slate-200 rounded disabled:opacity-40 hover:bg-slate-50">Prev</button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1 text-xs border border-slate-200 rounded disabled:opacity-40 hover:bg-slate-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}