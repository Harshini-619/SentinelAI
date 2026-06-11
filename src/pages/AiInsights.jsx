import { useState } from 'react';
import { Brain, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { generateAiRecommendations } from '../lib/sentinelData';

const recommendations = generateAiRecommendations();

const PRIORITY_COLORS = {
  Critical: 'bg-red-100 text-red-700 border-red-200',
  High: 'bg-orange-100 text-orange-700 border-orange-200',
  Medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  Low: 'bg-green-100 text-green-700 border-green-200',
};
const EFFORT_COLORS = {
  Low: 'text-green-600',
  Medium: 'text-yellow-600',
  High: 'text-red-600',
};

export default function AiInsights() {
  const [expanded, setExpanded] = useState('rec-001');
  const [applied, setApplied] = useState([]);
  const [filter, setFilter] = useState('All');

  const priorities = ['All', 'Critical', 'High', 'Medium', 'Low'];
  const filtered = filter === 'All' ? recommendations : recommendations.filter(r => r.priority === filter);

  function applyRec(id) {
    setApplied(prev => prev.includes(id) ? prev : [...prev, id]);
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">AI Security Insights</h1>
        <p className="text-sm text-slate-500 mt-0.5">AI-generated recommendations based on detected threats and risk patterns</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['Critical', 'High', 'Medium', 'Low'].map(p => {
          const count = recommendations.filter(r => r.priority === p).length;
          const colors = { Critical: 'red', High: 'orange', Medium: 'yellow', Low: 'green' };
          const c = colors[p];
          return (
            <div key={p} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm text-center">
              <div className={`text-2xl font-bold ${c === 'red' ? 'text-red-600' : c === 'orange' ? 'text-orange-600' : c === 'yellow' ? 'text-yellow-600' : 'text-green-600'}`}>{count}</div>
              <div className="text-xs text-slate-500 mt-1">{p} Priority</div>
            </div>
          );
        })}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {priorities.map(p => (
          <button
            key={p}
            onClick={() => setFilter(p)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${filter === p ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Recommendations */}
      <div className="space-y-3">
        {filtered.map(rec => (
          <div key={rec.id} className={`bg-white rounded-xl border shadow-sm overflow-hidden transition-all ${applied.includes(rec.id) ? 'border-green-300 opacity-70' : 'border-slate-200'}`}>
            <button
              className="w-full flex items-start justify-between p-5 hover:bg-slate-50 text-left"
              onClick={() => setExpanded(expanded === rec.id ? null : rec.id)}
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                {applied.includes(rec.id) ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <Brain className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-slate-900">{rec.title}</span>
                    <span className={`text-xs font-medium border rounded-full px-2 py-0.5 ${PRIORITY_COLORS[rec.priority]}`}>{rec.priority}</span>
                    <span className="text-xs text-slate-400 bg-slate-100 border border-slate-200 rounded-full px-2 py-0.5">{rec.category}</span>
                    {applied.includes(rec.id) && <span className="text-xs text-green-600 font-medium">✓ Applied</span>}
                  </div>
                  <p className="text-sm text-slate-600">{rec.description}</p>
                </div>
              </div>
              {expanded === rec.id ? <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1 ml-3" /> : <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1 ml-3" />}
            </button>

            {expanded === rec.id && (
              <div className="border-t border-slate-100 p-5 bg-slate-50">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Implementation Steps</p>
                    <ol className="space-y-2">
                      {rec.steps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                          <span className="w-5 h-5 bg-blue-100 text-blue-700 rounded-full text-xs flex items-center justify-center flex-shrink-0 font-bold mt-0.5">{i + 1}</span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Affected Resources</p>
                    <ul className="space-y-1">
                      {rec.affectedResources.map((r, i) => (
                        <li key={i} className="text-xs font-mono bg-white border border-slate-200 rounded px-2 py-1 text-slate-700">{r}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Details</p>
                    <div className="space-y-2">
                      <div>
                        <div className="text-xs text-slate-400">Impact</div>
                        <div className="text-sm text-slate-700 font-medium">{rec.impact}</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-400">Implementation Effort</div>
                        <div className={`text-sm font-bold ${EFFORT_COLORS[rec.effort]}`}>{rec.effort}</div>
                      </div>
                    </div>
                    {!applied.includes(rec.id) && (
                      <button
                        onClick={() => applyRec(rec.id)}
                        className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        Mark as Applied
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}