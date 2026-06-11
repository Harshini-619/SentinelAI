import { useState } from 'react';
import { Search, CheckCircle2, Clock, AlertTriangle, Cpu, ChevronDown, ChevronUp, Terminal, Play, X } from 'lucide-react';
import SeverityBadge from '../components/SeverityBadge';
import { runThreatHunt } from '../lib/sentinelData';

const HUNT_STEPS = [
  { id: 1, label: 'Analyzing cloud activity logs', detail: 'Scanning 847,293 API log entries across 5 regions...' },
  { id: 2, label: 'Correlating security events', detail: 'Cross-referencing 200 security events with behavioral baselines...' },
  { id: 3, label: 'Matching Indicators of Compromise', detail: 'Checking against 14,200 known IoC signatures...' },
  { id: 4, label: 'Detecting behavioral anomalies', detail: 'Running ML-based anomaly detection on user/entity behavior...' },
  { id: 5, label: 'Generating threat findings', detail: 'Compiling and prioritizing discovered threats...' },
];

export default function ThreatHunting() {
  const [hunting, setHunting] = useState(false);
  const [step, setStep] = useState(0);
  const [findings, setFindings] = useState([]);
  const [history, setHistory] = useState([]);
  const [expanded, setExpanded] = useState(null);

  function startHunt() {
    setHunting(true);
    setStep(0);
    setFindings([]);
    let s = 0;
    const interval = setInterval(() => {
      s++;
      setStep(s);
      if (s >= HUNT_STEPS.length) {
        clearInterval(interval);
        const results = runThreatHunt();
        setFindings(results);
        setHunting(false);
        setHistory(prev => [{
          id: `hunt-${Date.now()}`,
          timestamp: new Date().toLocaleString(),
          findingsCount: results.length,
          criticalCount: results.filter(f => f.severity === 'Critical').length,
        }, ...prev]);
      }
    }, 1000);
  }

  const confidenceColor = c => c >= 90 ? 'text-red-600' : c >= 75 ? 'text-orange-600' : 'text-yellow-600';

  // Custom Query state
  const [queryText, setQueryText] = useState('');
  const [queryRunning, setQueryRunning] = useState(false);
  const [queryResults, setQueryResults] = useState(null);

  const SAMPLE_QUERIES = [
    'source_ip = "192.168.1.*" AND failed_logins > 5',
    'event_type = "privilege_escalation" AND region = "us-east-1"',
    'user_agent CONTAINS "sqlmap" OR user_agent CONTAINS "nikto"',
    'bytes_out > 50000000 AND hour BETWEEN 0 AND 5',
  ];

  function runCustomQuery() {
    if (!queryText.trim()) return;
    setQueryRunning(true);
    setQueryResults(null);
    setTimeout(() => {
      const count = Math.floor(Math.random() * 12);
      setQueryResults({
        query: queryText,
        matchedEvents: count,
        executionMs: Math.floor(Math.random() * 800) + 120,
        rows: Array.from({ length: count }, (_, i) => ({
          id: `EVT-${1000 + i}`,
          timestamp: new Date(Date.now() - Math.random() * 86400000 * 7).toLocaleString(),
          source: ['10.0.2.' + (i + 1), '203.0.113.' + (i * 3 + 1), '198.51.' + i + '.0'][i % 3],
          event: ['Failed login', 'Privilege escalation', 'Unusual data transfer', 'API abuse detected', 'Lateral movement'][i % 5],
          severity: ['Critical', 'High', 'Medium', 'Low'][i % 4],
        })),
      });
      setQueryRunning(false);
    }, 1200);
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Autonomous Threat Hunter</h1>
        <p className="text-sm text-slate-500 mt-0.5">AI-driven threat hunting across all cloud environments</p>
      </div>

      {/* Control Panel */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h3 className="font-semibold text-slate-900 mb-1">AI Threat Hunt Engine</h3>
            <p className="text-sm text-slate-500">Automatically analyzes logs, correlates events, matches IoCs, and surfaces hidden threats.</p>
          </div>
          <button
            onClick={startHunt}
            disabled={hunting}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm flex-shrink-0"
          >
            <Cpu className="w-4 h-4" />
            {hunting ? 'Hunt In Progress...' : 'Start AI Threat Hunt'}
          </button>
        </div>

        {/* Progress */}
        {(hunting || findings.length > 0) && (
          <div className="mt-5 space-y-2">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-3">Hunt Progress</p>
            {HUNT_STEPS.map((s, idx) => {
              const done = step > idx;
              const active = step === idx + 1 && hunting;
              return (
                <div key={s.id} className={`flex items-start gap-3 p-3 rounded-lg border text-sm transition-all ${
                  done ? 'bg-green-50 border-green-200' : active ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200'
                }`}>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                  ) : active ? (
                    <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin flex-shrink-0 mt-0.5" />
                  ) : (
                    <Clock className="w-4 h-4 text-slate-300 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className={`font-medium ${done ? 'text-green-800' : active ? 'text-blue-800' : 'text-slate-400'}`}>{s.label}</div>
                    {(done || active) && <div className={`text-xs mt-0.5 ${done ? 'text-green-600' : 'text-blue-600'}`}>{s.detail}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Custom Query Interface */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-slate-500" />
          <h3 className="font-semibold text-slate-900">Custom Query</h3>
          <span className="text-xs text-slate-400 ml-1">Search logs &amp; events with custom expressions</span>
        </div>
        <div className="p-5 space-y-4">
          {/* Query input */}
          <div className="relative">
            <textarea
              value={queryText}
              onChange={e => setQueryText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) runCustomQuery(); }}
              placeholder='e.g. source_ip = "10.0.*" AND failed_logins > 3'
              rows={3}
              className="w-full font-mono text-sm border border-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-slate-50 placeholder:text-slate-400"
            />
          </div>

          {/* Sample queries */}
          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">Sample queries:</p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_QUERIES.map((q, i) => (
                <button
                  key={i}
                  onClick={() => setQueryText(q)}
                  className="text-xs bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 border border-slate-200 hover:border-blue-200 rounded px-2.5 py-1 font-mono transition-colors"
                >
                  {q.length > 40 ? q.slice(0, 40) + '…' : q}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={runCustomQuery}
              disabled={queryRunning || !queryText.trim()}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              {queryRunning ? 'Running…' : 'Run Query'}
            </button>
            {queryText && (
              <button onClick={() => { setQueryText(''); setQueryResults(null); }} className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1">
                <X className="w-3.5 h-3.5" /> Clear
              </button>
            )}
            <span className="text-xs text-slate-400 ml-auto hidden sm:block">Ctrl+Enter to run</span>
          </div>

          {/* Results */}
          {queryRunning && (
            <div className="flex items-center gap-2 text-sm text-blue-600 py-2">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              Executing query…
            </div>
          )}
          {queryResults && (
            <div className="space-y-3">
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span><span className="font-semibold text-slate-800">{queryResults.matchedEvents}</span> events matched</span>
                <span>{queryResults.executionMs}ms execution time</span>
                {queryResults.matchedEvents === 0 && <span className="text-green-600 font-medium">No threats found for this query</span>}
              </div>
              {queryResults.rows.length > 0 && (
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
                      <tr>
                        <th className="px-3 py-2 text-left">Event ID</th>
                        <th className="px-3 py-2 text-left">Timestamp</th>
                        <th className="px-3 py-2 text-left">Source IP</th>
                        <th className="px-3 py-2 text-left">Event</th>
                        <th className="px-3 py-2 text-left">Severity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {queryResults.rows.map(row => (
                        <tr key={row.id} className="hover:bg-slate-50">
                          <td className="px-3 py-2 font-mono text-xs text-slate-600">{row.id}</td>
                          <td className="px-3 py-2 text-xs text-slate-500 whitespace-nowrap">{row.timestamp}</td>
                          <td className="px-3 py-2 font-mono text-xs text-slate-700">{row.source}</td>
                          <td className="px-3 py-2 text-xs text-slate-700">{row.event}</td>
                          <td className="px-3 py-2"><SeverityBadge severity={row.severity} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Findings */}
      {findings.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-slate-900">Hunt Findings</h3>
            <span className="bg-red-100 text-red-700 border border-red-200 rounded-full px-2.5 py-0.5 text-xs font-medium">
              {findings.length} threats found
            </span>
          </div>

          {findings.map(f => (
            <div key={f.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div
                className="flex items-start justify-between p-5 cursor-pointer hover:bg-slate-50"
                onClick={() => setExpanded(expanded === f.id ? null : f.id)}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${f.severity === 'Critical' ? 'text-red-500' : f.severity === 'High' ? 'text-orange-500' : 'text-yellow-500'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-slate-900">{f.category}</span>
                      <SeverityBadge severity={f.severity} />
                      <span className={`text-xs font-medium ${confidenceColor(f.confidence)}`}>
                        {f.confidence}% confidence
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{f.description}</p>
                  </div>
                </div>
                {expanded === f.id ? <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1" /> : <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1" />}
              </div>

              {expanded === f.id && (
                <div className="border-t border-slate-100 p-5 grid grid-cols-1 md:grid-cols-3 gap-5 bg-slate-50">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Indicators of Compromise</p>
                    <ul className="space-y-1">
                      {f.indicators.map((ind, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                          <span className="text-red-400 mt-0.5">•</span> {ind}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Affected Resources</p>
                    <ul className="space-y-1">
                      {f.affectedResources.map((r, i) => (
                        <li key={i} className="text-xs font-mono bg-white border border-slate-200 rounded px-2 py-1 text-slate-700">{r}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Recommendation</p>
                    <p className="text-sm text-slate-700">{f.recommendation}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Hunt History */}
      {history.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">Hunt History</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {history.map(h => (
              <div key={h.id} className="px-5 py-3 flex items-center justify-between text-sm">
                <span className="text-slate-600">{h.timestamp}</span>
                <div className="flex items-center gap-3">
                  <span className="text-slate-700">{h.findingsCount} findings</span>
                  {h.criticalCount > 0 && (
                    <span className="bg-red-100 text-red-700 border border-red-200 rounded-full px-2 py-0.5 text-xs">
                      {h.criticalCount} Critical
                    </span>
                  )}
                  <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full border border-green-200">Completed</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}