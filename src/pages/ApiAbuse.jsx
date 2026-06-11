import { useState } from 'react';
import { Shield, TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle } from 'lucide-react';
import { analyzeApiAbuse } from '../lib/sentinelData';

function ScoreGauge({ score, label }) {
  const color = score >= 80 ? '#DC2626' : score >= 60 ? '#F59E0B' : score >= 40 ? '#3B82F6' : '#16A34A';
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="50" fill="none" stroke="#E2E8F0" strokeWidth="12" />
          <circle
            cx="60" cy="60" r="50" fill="none" stroke={color} strokeWidth="12"
            strokeDasharray={`${(score / 100) * 314} 314`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-900">{score}</span>
          <span className="text-xs text-slate-500">/100</span>
        </div>
      </div>
      <span className="text-sm font-medium text-slate-700 mt-2">{label}</span>
    </div>
  );
}

const THREAT_LEVEL_COLORS = {
  Low: 'bg-green-100 text-green-700 border-green-200',
  Medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  High: 'bg-orange-100 text-orange-700 border-orange-200',
  Critical: 'bg-red-100 text-red-700 border-red-200',
};

export default function ApiAbuse() {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  function analyze() {
    setAnalyzing(true);
    setTimeout(() => {
      setResult(analyzeApiAbuse());
      setAnalyzing(false);
    }, 1800);
  }

  const TrendIcon = ({ trend }) => {
    if (trend === 'up') return <TrendingUp className="w-3.5 h-3.5 text-red-500" />;
    if (trend === 'down') return <TrendingDown className="w-3.5 h-3.5 text-green-500" />;
    return <Minus className="w-3.5 h-3.5 text-slate-400" />;
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">API Abuse Detection</h1>
        <p className="text-sm text-slate-500 mt-0.5">Detect and analyze malicious API usage patterns in real-time</p>
      </div>

      {/* Trigger */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h3 className="font-semibold text-slate-900 mb-1">API Traffic Analyzer</h3>
            <p className="text-sm text-slate-500">
              Analyze request frequency, token misuse, rate limit violations, credential stuffing, bot traffic, and failed authentication attempts.
            </p>
          </div>
          <button
            onClick={analyze}
            disabled={analyzing}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm flex-shrink-0"
          >
            <Shield className="w-4 h-4" />
            {analyzing ? 'Analyzing...' : 'Analyze API Traffic'}
          </button>
        </div>
        {analyzing && (
          <div className="mt-4 flex items-center gap-3 text-sm text-blue-700">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            Scanning 847,293 API calls across all endpoints...
          </div>
        )}
      </div>

      {result && (
        <>
          {/* Score Summary */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="font-semibold text-slate-900 mb-5">Analysis Results</h3>
            <div className="flex flex-wrap items-center justify-around gap-6 mb-6">
              <ScoreGauge score={result.overallAbuseScore} label="Abuse Score" />
              <ScoreGauge score={result.riskScore} label="Risk Score" />
              <div className="flex flex-col items-center gap-2">
                <span className={`text-2xl font-bold border rounded-full px-5 py-2 ${THREAT_LEVEL_COLORS[result.threatLevel]}`}>
                  {result.threatLevel}
                </span>
                <span className="text-sm font-medium text-slate-700">Threat Level</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-5">
              <div className="text-center">
                <div className="text-xl font-bold text-slate-900">{result.totalRequests.toLocaleString()}</div>
                <div className="text-xs text-slate-500 mt-1">Total Requests</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-orange-600">{result.suspiciousRequests.toLocaleString()}</div>
                <div className="text-xs text-slate-500 mt-1">Suspicious Requests</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-red-600">{result.blockedRequests.toLocaleString()}</div>
                <div className="text-xs text-slate-500 mt-1">Blocked Requests</div>
              </div>
            </div>
          </div>

          {/* Breakdown */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">Abuse Category Breakdown</h3>
            </div>
            <div className="divide-y divide-slate-50">
              {result.breakdown.map(item => (
                <div key={item.category} className="px-5 py-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium text-slate-700">{item.category}</span>
                      <div className="flex items-center gap-2">
                        <TrendIcon trend={item.trend} />
                        <span className="text-sm font-bold text-slate-900">{item.score}/100</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${item.score}%`,
                          background: item.score >= 80 ? '#DC2626' : item.score >= 60 ? '#F59E0B' : '#3B82F6'
                        }}
                      />
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 flex-shrink-0 w-24 text-right">{item.count.toLocaleString()} events</div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Abusive IPs */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900">Top Abusive IP Addresses</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      {['IP Address', 'Country', 'Requests', 'Status'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {result.topAbusiveIPs.map(ip => (
                      <tr key={ip.ip} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-xs">{ip.ip}</td>
                        <td className="px-4 py-3 text-slate-600">{ip.country}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">{ip.requests.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          {ip.blocked ? (
                            <span className="flex items-center gap-1 text-xs text-red-700 bg-red-50 border border-red-200 rounded-full px-2 py-0.5">
                              <AlertTriangle className="w-3 h-3" /> Blocked
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs text-orange-700 bg-orange-50 border border-orange-200 rounded-full px-2 py-0.5">
                              <AlertTriangle className="w-3 h-3" /> Active
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Endpoint Abuse */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900">Endpoint Abuse Analysis</h3>
              </div>
              <div className="p-5 space-y-4">
                {result.endpointAbuse.map(ep => {
                  const pct = Math.round((ep.abuseCalls / ep.totalCalls) * 100);
                  return (
                    <div key={ep.endpoint}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-mono text-slate-700">{ep.endpoint}</span>
                        <span className="text-red-600 font-medium">{pct}% abusive</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="h-2 bg-red-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between text-xs text-slate-400 mt-1">
                        <span>{ep.abuseCalls.toLocaleString()} abuse calls</span>
                        <span>{ep.totalCalls.toLocaleString()} total calls</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}