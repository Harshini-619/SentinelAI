import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  Activity, Shield, AlertTriangle, Server, TrendingUp, ShieldCheck,
  ArrowRight, Zap
} from 'lucide-react';
import MetricCard from '../components/MetricCard';
import SeverityBadge from '../components/SeverityBadge';
import StatusBadge from '../components/StatusBadge';
import {
  generateAlerts, generateAssets, getDashboardStats,
  getThreatTrendData, getApiUsageTrendData, getAttackSourceData, getThreatCategoryData,
  getLiveAttackSteps
} from '../lib/sentinelData';

const alerts = generateAlerts();
const assets = generateAssets();
const stats = getDashboardStats(alerts, assets);
const threatTrend = getThreatTrendData();
const apiTrend = getApiUsageTrendData();
const attackSources = getAttackSourceData();
const threatCategories = getThreatCategoryData();

export default function Dashboard() {
  const navigate = useNavigate();
  const [simRunning, setSimRunning] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const [simDone, setSimDone] = useState(false);
  const simSteps = getLiveAttackSteps();

  function runSimulation() {
    setSimRunning(true);
    setSimStep(0);
    setSimDone(false);
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setSimStep(step);
      if (step >= simSteps.length) {
        clearInterval(interval);
        setSimRunning(false);
        setSimDone(true);
      }
    }, 1200);
  }

  const recentAlerts = alerts.slice(0, 10);

  const stepColors = {
    attack: 'bg-red-100 border-red-300 text-red-700',
    detection: 'bg-yellow-100 border-yellow-300 text-yellow-700',
    ai: 'bg-blue-100 border-blue-300 text-blue-700',
    alert: 'bg-orange-100 border-orange-300 text-orange-700',
    investigation: 'bg-purple-100 border-purple-300 text-purple-700',
    containment: 'bg-cyan-100 border-cyan-300 text-cyan-700',
    resolved: 'bg-green-100 border-green-300 text-green-700',
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Security Operations Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Real-time threat visibility across all cloud environments</p>
        </div>
        <button
          onClick={runSimulation}
          disabled={simRunning}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          <Zap className="w-4 h-4" />
          {simRunning ? 'Simulation Running...' : 'Run Live Attack Simulation'}
        </button>
      </div>

      {/* Live Attack Simulation Panel */}
      {(simRunning || simDone) && (
        <div className="bg-slate-900 rounded-xl border border-slate-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className={`w-2 h-2 rounded-full ${simRunning ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`} />
            <span className="text-white font-semibold text-sm">
              {simRunning ? 'Live Attack Simulation — In Progress' : 'Simulation Complete — All Threats Neutralized'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {simSteps.map((step, idx) => (
              <div
                key={step.id}
                className={`border rounded-lg p-3 text-xs transition-all ${
                  idx < simStep
                    ? stepColors[step.type]
                    : 'bg-slate-800 border-slate-700 text-slate-500'
                }`}
              >
                <div className="font-semibold mb-1">Step {step.id}: {step.label}</div>
                <div className="opacity-80">{step.detail}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard title="Total API Calls" value={stats.totalApiCalls.toLocaleString()} icon={Activity} color="blue" sub="Last 30 days" />
        <MetricCard title="Threats Detected" value={stats.threatsDetected} icon={AlertTriangle} color="red" sub="Active threats" trend={{ up: true, label: '+12% vs last week' }} />
        <MetricCard title="Active Investigations" value={stats.activeInvestigations} icon={Shield} color="orange" sub="In progress" />
        <MetricCard title="Assets Monitored" value={stats.assetsMonitored} icon={Server} color="slate" sub="Cloud resources" />
        <MetricCard title="High-Risk Events" value={stats.highRiskEvents} icon={TrendingUp} color="red" sub="Critical + High" trend={{ up: true, label: '+8% vs last week' }} />
        <MetricCard title="Security Score" value={`${stats.securityScore}/100`} icon={ShieldCheck} color="green" sub="Overall posture" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Threat Trend */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-1">Threat Trends — Last 30 Days</h3>
          <p className="text-xs text-slate-500 mb-4">Daily alert volume by severity</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={threatTrend.slice(-14)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend iconType="circle" iconSize={8} />
              <Area type="monotone" dataKey="critical" stackId="1" stroke="#DC2626" fill="#FEE2E2" name="Critical" />
              <Area type="monotone" dataKey="high" stackId="1" stroke="#F59E0B" fill="#FEF3C7" name="High" />
              <Area type="monotone" dataKey="medium" stackId="1" stroke="#3B82F6" fill="#DBEAFE" name="Medium" />
              <Area type="monotone" dataKey="low" stackId="1" stroke="#16A34A" fill="#DCFCE7" name="Low" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* API Usage */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-1">API Traffic Analysis — Last 7 Days</h3>
          <p className="text-xs text-slate-500 mb-4">Normal vs suspicious vs blocked traffic</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={apiTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend iconType="square" iconSize={8} />
              <Bar dataKey="normal" fill="#3B82F6" name="Normal" radius={[2, 2, 0, 0]} />
              <Bar dataKey="suspicious" fill="#F59E0B" name="Suspicious" radius={[2, 2, 0, 0]} />
              <Bar dataKey="blocked" fill="#DC2626" name="Blocked" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Attack Sources */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-1">Attack Sources</h3>
          <p className="text-xs text-slate-500 mb-4">Threat origin distribution</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={attackSources} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} label={({ name, value }) => `${name}: ${value}%`} labelLine={false}>
                {attackSources.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip formatter={(val) => `${val}%`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {attackSources.map(s => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs text-slate-600">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.fill }} />
                {s.name} ({s.value}%)
              </div>
            ))}
          </div>
        </div>

        {/* Threat Categories */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm xl:col-span-2">
          <h3 className="font-semibold text-slate-900 mb-1">Threat Categories</h3>
          <p className="text-xs text-slate-500 mb-4">Alert distribution by type</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={threatCategories} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={120} />
              <Tooltip />
              <Bar dataKey="count" name="Alerts" radius={[0, 3, 3, 0]}>
                {threatCategories.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Alerts Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h3 className="font-semibold text-slate-900">Recent Alerts</h3>
            <p className="text-xs text-slate-500 mt-0.5">Latest security events requiring attention</p>
          </div>
          <button
            onClick={() => navigate('/alerts')}
            className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['Alert ID', 'Timestamp', 'Threat Type', 'Severity', 'Source', 'Status', 'Action'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {recentAlerts.map(alert => (
                <tr key={alert.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{alert.id}</td>
                  <td className="px-4 py-3 text-slate-600 text-xs whitespace-nowrap">{new Date(alert.timestamp).toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-700 font-medium">{alert.threatType}</td>
                  <td className="px-4 py-3"><SeverityBadge severity={alert.severity} /></td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{alert.source}</td>
                  <td className="px-4 py-3"><StatusBadge status={alert.status} /></td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => navigate(`/investigations?alert=${alert.id}`)}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Investigate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}