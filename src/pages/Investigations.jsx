import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { FileText, Clock, User, ChevronDown, ChevronUp, Save } from 'lucide-react';
import { generateAlerts } from '../lib/sentinelData';
import SeverityBadge from '../components/SeverityBadge';
import StatusBadge from '../components/StatusBadge';

const allAlerts = generateAlerts();

export default function Investigations() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const initialAlertId = params.get('alert');

  const investigateable = allAlerts.filter(a => a.status !== 'Resolved');
  const [selectedId, setSelectedId] = useState(initialAlertId || investigateable[0]?.id || null);
  const [notes, setNotes] = useState({});
  const [resolutions, setResolutions] = useState({});
  const [statuses, setStatuses] = useState({});
  const [saved, setSaved] = useState({});
  const [timelineOpen, setTimelineOpen] = useState(true);

  const selected = allAlerts.find(a => a.id === selectedId);

  function save(id) {
    setSaved(prev => ({ ...prev, [id]: true }));
    setTimeout(() => setSaved(prev => ({ ...prev, [id]: false })), 2000);
  }

  const statusColor = type => ({
    attack: 'border-red-400 bg-red-50',
    detection: 'border-yellow-400 bg-yellow-50',
    ai: 'border-blue-400 bg-blue-50',
    alert: 'border-orange-400 bg-orange-50',
    investigation: 'border-purple-400 bg-purple-50',
    containment: 'border-cyan-400 bg-cyan-50',
    resolved: 'border-green-400 bg-green-50',
  }[type] || 'border-slate-300 bg-slate-50');

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Incident Investigation Workspace</h1>
        <p className="text-sm text-slate-500 mt-0.5">Deep-dive investigation with timeline, evidence, and resolution tracking</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Left: Alert List */}
        <div className="xl:col-span-1">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
              <h3 className="font-semibold text-slate-700 text-sm">Active Cases ({investigateable.length})</h3>
            </div>
            <div className="divide-y divide-slate-50 max-h-[70vh] overflow-y-auto">
              {investigateable.map(a => (
                <button
                  key={a.id}
                  onClick={() => setSelectedId(a.id)}
                  className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${selectedId === a.id ? 'bg-blue-50 border-l-2 border-blue-400' : ''}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-slate-600">{a.id}</span>
                    <SeverityBadge severity={a.severity} />
                  </div>
                  <div className="text-xs text-slate-700 font-medium truncate">{a.threatType}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{new Date(a.timestamp).toLocaleDateString()}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Investigation Panel */}
        <div className="xl:col-span-3 space-y-5">
          {selected ? (
            <>
              {/* Header */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="font-bold text-slate-900 text-lg">{selected.id}</h2>
                      <SeverityBadge severity={selected.severity} />
                      <StatusBadge status={statuses[selected.id] || selected.status} />
                    </div>
                    <p className="text-slate-700 font-medium">{selected.threatType}</p>
                    <p className="text-sm text-slate-500 mt-1">{selected.description}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xs text-slate-500">Risk Score</div>
                    <div className={`text-3xl font-bold ${selected.riskScore >= 85 ? 'text-red-600' : selected.riskScore >= 65 ? 'text-orange-600' : 'text-yellow-600'}`}>{selected.riskScore}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-100">
                  {[['Source', selected.source], ['Region', selected.region], ['IP', selected.ip], ['Detected', new Date(selected.timestamp).toLocaleString()]].map(([k, v]) => (
                    <div key={k}>
                      <div className="text-xs text-slate-400 mb-0.5">{k}</div>
                      <div className="text-sm text-slate-700 font-medium truncate">{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Timeline */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <button
                  onClick={() => setTimelineOpen(!timelineOpen)}
                  className="w-full flex items-center justify-between px-5 py-4 border-b border-slate-100 hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span className="font-semibold text-slate-900">Investigation Timeline</span>
                  </div>
                  {timelineOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {timelineOpen && (
                  <div className="p-5">
                    <div className="relative">
                      <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-200" />
                      <div className="space-y-4">
                        {(selected.timeline || []).map((event, i) => (
                          <div key={i} className="flex items-start gap-4 pl-10 relative">
                            <div className="absolute left-2.5 w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow" style={{ top: '4px' }} />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-medium text-slate-900">{event.event}</span>
                                <span className="text-xs text-slate-400">by {event.actor}</span>
                              </div>
                              <div className="text-xs text-slate-400 mt-0.5">{new Date(event.time).toLocaleString()}</div>
                            </div>
                          </div>
                        ))}
                        {/* Current state */}
                        <div className="flex items-start gap-4 pl-10 relative">
                          <div className="absolute left-2.5 w-3 h-3 bg-orange-400 rounded-full border-2 border-white shadow animate-pulse" style={{ top: '4px' }} />
                          <div className="flex-1">
                            <div className="text-sm font-medium text-orange-700">Investigation in progress</div>
                            <div className="text-xs text-slate-400 mt-0.5">Now · Alex Morgan</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Evidence Panel */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
                  <FileText className="w-4 h-4 text-slate-500" />
                  <h3 className="font-semibold text-slate-900">Evidence & Indicators</h3>
                </div>
                <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Event Metadata</p>
                    <div className="space-y-2">
                      {[
                        ['Alert ID', selected.id],
                        ['Threat Type', selected.threatType],
                        ['Source IP', selected.ip],
                        ['Region', selected.region],
                        ['Risk Score', selected.riskScore + '/100'],
                      ].map(([k, v]) => (
                        <div key={k} className="flex gap-2 text-xs">
                          <span className="text-slate-400 w-28 flex-shrink-0">{k}</span>
                          <span className="font-mono text-slate-700 font-medium">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Threat Context</p>
                    <div className="bg-slate-900 rounded-lg p-3 font-mono text-xs text-green-400 space-y-1">
                      <div>{"{"}</div>
                      <div className="pl-4">"source": "{selected.source}",</div>
                      <div className="pl-4">"ip": "{selected.ip}",</div>
                      <div className="pl-4">"type": "{selected.threatType}",</div>
                      <div className="pl-4">"severity": "{selected.severity}",</div>
                      <div className="pl-4">"risk_score": {selected.riskScore}</div>
                      <div>{"}"}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
                  <User className="w-4 h-4 text-slate-500" />
                  <h3 className="font-semibold text-slate-900">Investigator Notes</h3>
                </div>
                <div className="p-5">
                  <textarea
                    value={notes[selected.id] || ''}
                    onChange={e => setNotes(prev => ({ ...prev, [selected.id]: e.target.value }))}
                    placeholder="Add investigation notes, findings, and observations..."
                    rows={4}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
              </div>

              {/* Resolution */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                <div className="px-5 py-4 border-b border-slate-100">
                  <h3 className="font-semibold text-slate-900">Resolution</h3>
                </div>
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-2">Update Status</label>
                      <select
                        value={statuses[selected.id] || selected.status}
                        onChange={e => setStatuses(prev => ({ ...prev, [selected.id]: e.target.value }))}
                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {['Open', 'Investigating', 'Escalated', 'Resolved'].map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={() => save(selected.id)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        <Save className="w-4 h-4" />
                        {saved[selected.id] ? 'Saved!' : 'Save Investigation'}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-2">Resolution Comments</label>
                    <textarea
                      value={resolutions[selected.id] || ''}
                      onChange={e => setResolutions(prev => ({ ...prev, [selected.id]: e.target.value }))}
                      placeholder="Describe the resolution, root cause, and containment actions taken..."
                      rows={3}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-12 shadow-sm text-center">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Select a case from the left to begin investigation</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}