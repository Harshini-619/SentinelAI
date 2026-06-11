import { useState } from 'react';
import { Save, Bell, Shield, User, Sliders, CheckCircle2, Trash2 } from 'lucide-react';
import { getSession, logout } from '../lib/auth';
import { useNavigate } from 'react-router-dom';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const session = getSession() || { name: 'Mannelli Harshini', role: 'Senior SOC Analyst', email: 'saiharshini860@gmail.com', avatar: 'MH' };

const TABS = [
  { id: 'profile', label: 'User Profile', icon: User },
  { id: 'thresholds', label: 'Alert Thresholds', icon: Sliders },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'dashboard', label: 'Dashboard', icon: Shield },
];

export default function Settings() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [saved, setSaved] = useState(false);

  const [profile, setProfile] = useState({ name: session.name, email: session.email, role: session.role, timezone: 'UTC-5 (Eastern Time)' });
  const [thresholds, setThresholds] = useState({ criticalScore: 85, highScore: 65, mediumScore: 40, apiRateLimit: 1000, authFailLimit: 5, alertRetention: 90 });
  const [notifications, setNotifications] = useState({ emailAlerts: true, criticalOnly: false, weeklyDigest: true, slackIntegration: false, pagerDuty: false, smsAlerts: false });
  const [dashboard, setDashboard] = useState({ refreshInterval: 30, defaultTimeRange: '7d', showCriticalFirst: true, compactView: false });

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  const inputCls = "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
  const labelCls = "text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5";

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">Configure platform preferences, thresholds, and notifications</p>
      </div>

      <div className="flex gap-6 flex-col xl:flex-row">
        {/* Sidebar */}
        <div className="xl:w-48 flex-shrink-0">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {TABS.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors text-left border-b border-slate-50 last:border-0 ${activeTab === tab.id ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-500 pl-[14px]' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="px-6 py-5 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">{TABS.find(t => t.id === activeTab)?.label}</h3>
            </div>
            <div className="p-6">
              {/* Profile */}
              {activeTab === 'profile' && (
                <div className="space-y-5">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center text-white text-lg font-bold">{session.avatar}</div>
                    <div>
                      <div className="font-semibold text-slate-900">{session.name}</div>
                      <div className="text-sm text-slate-500">{session.role}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Full Name</label>
                      <input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Email Address</label>
                      <input value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Job Title</label>
                      <input value={profile.role} onChange={e => setProfile(p => ({ ...p, role: e.target.value }))} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Timezone</label>
                      <select value={profile.timezone} onChange={e => setProfile(p => ({ ...p, timezone: e.target.value }))} className={inputCls}>
                        {['UTC-8 (Pacific Time)', 'UTC-7 (Mountain Time)', 'UTC-6 (Central Time)', 'UTC-5 (Eastern Time)', 'UTC+0 (London)', 'UTC+1 (Paris)', 'UTC+8 (Singapore)'].map(tz => <option key={tz}>{tz}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Danger Zone */}
                  <div className="mt-6 pt-6 border-t border-red-100">
                    <div className="text-xs font-semibold text-red-500 uppercase tracking-wide mb-3">Danger Zone</div>
                    <div className="flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-lg">
                      <div>
                        <div className="text-sm font-medium text-slate-900">Delete Account</div>
                        <div className="text-xs text-slate-500 mt-0.5">Permanently delete your account and all data</div>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px]">
                            <Trash2 className="w-4 h-4" />
                            Delete Account
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Account</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. Your account and all associated data will be permanently deleted from SentinelAI.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-red-600 hover:bg-red-700 text-white"
                              onClick={() => { logout(); navigate('/login'); }}
                            >
                              Yes, Delete Account
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              )}

              {/* Thresholds */}
              {activeTab === 'thresholds' && (
                <div className="space-y-5">
                  <p className="text-sm text-slate-500">Configure the risk score thresholds that determine alert severity classifications.</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {[
                      { key: 'criticalScore', label: 'Critical Severity Threshold', max: 100 },
                      { key: 'highScore', label: 'High Severity Threshold', max: 100 },
                      { key: 'mediumScore', label: 'Medium Severity Threshold', max: 100 },
                      { key: 'apiRateLimit', label: 'API Rate Limit (req/min)', max: 10000 },
                      { key: 'authFailLimit', label: 'Auth Failure Limit (per hour)', max: 50 },
                      { key: 'alertRetention', label: 'Alert Retention (days)', max: 365 },
                    ].map(({ key, label, max }) => (
                      <div key={key}>
                        <label className={labelCls}>{label}</label>
                        <div className="flex items-center gap-3">
                          <input
                            type="range" min={0} max={max}
                            value={thresholds[key]}
                            onChange={e => setThresholds(t => ({ ...t, [key]: Number(e.target.value) }))}
                            className="flex-1"
                          />
                          <span className="text-sm font-bold text-slate-700 w-12 text-right">{thresholds[key]}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notifications */}
              {activeTab === 'notifications' && (
                <div className="space-y-4">
                  {[
                    { key: 'emailAlerts', label: 'Email Alerts', desc: 'Receive security alerts via email' },
                    { key: 'criticalOnly', label: 'Critical Alerts Only', desc: 'Only notify for Critical severity alerts' },
                    { key: 'weeklyDigest', label: 'Weekly Security Digest', desc: 'Weekly summary of security posture' },
                    { key: 'slackIntegration', label: 'Slack Integration', desc: 'Send alerts to Slack workspace' },
                    { key: 'pagerDuty', label: 'PagerDuty Integration', desc: 'Escalate critical alerts to PagerDuty' },
                    { key: 'smsAlerts', label: 'SMS Alerts', desc: 'SMS notifications for critical events' },
                  ].map(({ key, label, desc }) => (
                    <div key={key} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                      <div>
                        <div className="text-sm font-medium text-slate-900">{label}</div>
                        <div className="text-xs text-slate-400">{desc}</div>
                      </div>
                      <button
                        onClick={() => setNotifications(n => ({ ...n, [key]: !n[key] }))}
                        className={`w-10 h-6 rounded-full transition-colors flex items-center px-0.5 ${notifications[key] ? 'bg-blue-600 justify-end' : 'bg-slate-200 justify-start'}`}
                      >
                        <div className="w-5 h-5 bg-white rounded-full shadow" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Dashboard */}
              {activeTab === 'dashboard' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className={labelCls}>Auto-Refresh Interval (seconds)</label>
                      <select value={dashboard.refreshInterval} onChange={e => setDashboard(d => ({ ...d, refreshInterval: Number(e.target.value) }))} className={inputCls}>
                        {[15, 30, 60, 120, 300].map(v => <option key={v} value={v}>{v}s</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Default Time Range</label>
                      <select value={dashboard.defaultTimeRange} onChange={e => setDashboard(d => ({ ...d, defaultTimeRange: e.target.value }))} className={inputCls}>
                        {['24h', '7d', '30d', '90d'].map(v => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {[
                      { key: 'showCriticalFirst', label: 'Show Critical Alerts First', desc: 'Sort alerts by severity in dashboard' },
                      { key: 'compactView', label: 'Compact View', desc: 'Reduce spacing for information density' },
                    ].map(({ key, label, desc }) => (
                      <div key={key} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                        <div>
                          <div className="text-sm font-medium text-slate-900">{label}</div>
                          <div className="text-xs text-slate-400">{desc}</div>
                        </div>
                        <button
                          onClick={() => setDashboard(d => ({ ...d, [key]: !d[key] }))}
                          className={`w-10 h-6 rounded-full transition-colors flex items-center px-0.5 ${dashboard[key] ? 'bg-blue-600 justify-end' : 'bg-slate-200 justify-start'}`}
                        >
                          <div className="w-5 h-5 bg-white rounded-full shadow" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-100 flex items-center gap-3">
              <button
                onClick={handleSave}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
              {saved && (
                <div className="flex items-center gap-1.5 text-sm text-green-600">
                  <CheckCircle2 className="w-4 h-4" />
                  Settings saved successfully
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}