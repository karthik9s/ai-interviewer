import { useState, useEffect } from 'react';
import {
  Trophy, TrendingUp, AlertTriangle, BookOpen, Lightbulb,
  Download, RotateCcw, Brain, User, Briefcase, Star,
  Mic, Camera, FileText, History, Award, Loader2,
} from 'lucide-react';
import { apiService } from '../services/apiService';

const roadmapItems = [
  { icon: Mic, label: 'Voice Interview' },
  { icon: Camera, label: 'Webcam Proctoring' },
  { icon: FileText, label: 'PDF Report Engine' },
  { icon: History, label: 'Historical Analytics' },
  { icon: Award, label: 'Leaderboard Ranking' },
];

function RadarChart({ competencies }) {
  const entries = Object.entries(competencies);
  const size = 200;
  const center = size / 2;
  const radius = 75;
  const levels = 4;

  const angleStep = (2 * Math.PI) / entries.length;
  const getPoint = (angle, r) => ({
    x: center + r * Math.cos(angle - Math.PI / 2),
    y: center + r * Math.sin(angle - Math.PI / 2),
  });

  const axisPoints = entries.map((_, i) => getPoint(i * angleStep, radius));
  const labelPoints = entries.map((_, i) => getPoint(i * angleStep, radius + 22));
  const dataPoints = entries.map(([, value], i) => getPoint(i * angleStep, (value / 100) * radius));

  const toPath = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  const gridPolygons = Array.from({ length: levels }, (_, l) => {
    const r = ((l + 1) / levels) * radius;
    const pts = entries.map((_, i) => getPoint(i * angleStep, r));
    return toPath(pts);
  });

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        {/* Grid */}
        {gridPolygons.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="rgba(148,163,184,0.1)" strokeWidth="1" />
        ))}

        {/* Axes */}
        {axisPoints.map((pt, i) => (
          <line
            key={i}
            x1={center} y1={center}
            x2={pt.x} y2={pt.y}
            stroke="rgba(148,163,184,0.15)"
            strokeWidth="1"
          />
        ))}

        {/* Data polygon */}
        <path
          d={toPath(dataPoints)}
          fill="rgba(99,102,241,0.25)"
          stroke="url(#radarGrad)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {dataPoints.map((pt, i) => (
          <circle key={i} cx={pt.x} cy={pt.y} r="4" fill="#818cf8" stroke="#1e293b" strokeWidth="2" />
        ))}

        {/* Labels */}
        {labelPoints.map((pt, i) => (
          <text
            key={i}
            x={pt.x}
            y={pt.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="10"
            fill="#94a3b8"
            fontWeight="600"
          >
            {entries[i][0]}
          </text>
        ))}

        <defs>
          <linearGradient id="radarGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
      </svg>

      {/* Legend values */}
      <div className="grid grid-cols-2 gap-2 mt-4 w-full max-w-xs">
        {entries.map(([key, value]) => (
          <div key={key} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/50">
            <span className="text-xs text-slate-400">{key}</span>
            <span className="text-xs font-bold text-indigo-400">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BarChart({ evaluations }) {
  return (
    <div className="space-y-3">
      {evaluations.map((ev, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="text-xs text-slate-500 w-8 flex-shrink-0">Q{i + 1}</span>
          <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                ev.score >= 8
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                  : ev.score >= 6
                  ? 'bg-gradient-to-r from-blue-500 to-blue-400'
                  : ev.score >= 4
                  ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                  : 'bg-gradient-to-r from-red-500 to-red-400'
              }`}
              style={{ width: `${(ev.score / 10) * 100}%` }}
            />
          </div>
          <span className={`text-xs font-bold w-10 text-right ${
            ev.score >= 8 ? 'text-emerald-400' : ev.score >= 6 ? 'text-blue-400' : ev.score >= 4 ? 'text-amber-400' : 'text-red-400'
          }`}>
            {ev.score}/10
          </span>
        </div>
      ))}
    </div>
  );
}

export default function ResultsPage({ candidateName, role, experience, evaluations, onReset }) {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiService.getResults(evaluations)
      .then((data) => setResults(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Opens the browser print dialog, where the report can be saved as PDF.
  const handleDownload = () => window.print();

  if (!loading && (error || !results)) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <p className="text-white font-semibold text-lg">We couldn't load your report</p>
          <p className="text-slate-400 text-sm mt-2">
            {error || 'Your answers were saved, but the report is not ready yet. Please try again shortly.'}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => window.location.reload()} className="px-5 py-2.5 rounded-xl glass border border-slate-700 text-slate-200 font-semibold hover:text-white cursor-pointer">
              Try again
            </button>
            <button onClick={onReset} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-500 cursor-pointer">
              Start a new interview
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={48} className="text-blue-400 animate-spin mx-auto mb-4" />
          <p className="text-white font-semibold text-lg">Generating your report...</p>
          <p className="text-slate-500 text-sm mt-2">Analyzing all 10 responses</p>
        </div>
      </div>
    );
  }

  const { overallScore, competencies, strengths, weaknesses, recommendedTopics, improvements } = results;

  // Per-question scores come from the finish step; merge them into the bar chart data.
  const chartEvaluations = (evaluations || []).map((ev, i) => ({
    ...ev,
    score: results.questionScores?.[i] ?? ev?.score ?? 0,
  }));

  const scoreColor =
    overallScore >= 80 ? 'from-emerald-500 to-emerald-600' :
    overallScore >= 60 ? 'from-blue-500 to-blue-600' :
    overallScore >= 40 ? 'from-amber-500 to-amber-600' :
    'from-red-500 to-red-600';

  const scoreLabel =
    overallScore >= 80 ? 'Excellent' :
    overallScore >= 60 ? 'Good' :
    overallScore >= 40 ? 'Fair' :
    'Needs Work';

  return (
    <div className="min-h-screen bg-slate-900 px-4 py-12">
      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-emerald-500/30 text-emerald-400 text-sm mb-4">
            <Trophy size={16} />
            Interview Complete
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Your Interview Report</h1>
          <p className="text-slate-400 flex items-center justify-center gap-3 text-sm flex-wrap">
            <span className="flex items-center gap-1"><User size={14} /> {candidateName}</span>
            <span className="text-slate-600">·</span>
            <span className="flex items-center gap-1"><Briefcase size={14} /> {experience} {role}</span>
          </p>
        </div>

        {/* Score Hero Card */}
        <div className={`glass rounded-3xl border border-slate-700/60 p-8 mb-6 bg-gradient-to-br from-slate-800/60 to-slate-900/40 text-center`}>
          <p className="text-slate-400 text-sm uppercase tracking-widest font-medium mb-4">Overall Performance Score</p>
          <div className="flex items-center justify-center mb-4">
            <div className={`w-36 h-36 rounded-full bg-gradient-to-br ${scoreColor} ring-4 ring-white/10 flex flex-col items-center justify-center shadow-2xl`}>
              <span className="text-5xl font-black text-white">{overallScore}</span>
              <span className="text-sm text-white/70 font-medium">/100</span>
            </div>
          </div>
          <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r ${scoreColor} text-white font-semibold text-sm mb-4`}>
            <Star size={14} />
            {scoreLabel}
          </div>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Based on {evaluations.length} questions across technical depth, communication, and problem-solving.
          </p>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Radar Chart */}
          <div className="glass rounded-2xl border border-slate-700/60 p-6">
            <h3 className="font-semibold text-white mb-6 flex items-center gap-2">
              <div className="w-5 h-5 rounded bg-indigo-500/20 flex items-center justify-center">
                <Brain size={12} className="text-indigo-400" />
              </div>
              Competency Radar
            </h3>
            <RadarChart competencies={competencies} />
          </div>

          {/* Bar Chart */}
          <div className="glass rounded-2xl border border-slate-700/60 p-6">
            <h3 className="font-semibold text-white mb-6 flex items-center gap-2">
              <div className="w-5 h-5 rounded bg-blue-500/20 flex items-center justify-center">
                <TrendingUp size={12} className="text-blue-400" />
              </div>
              Question-by-Question Scores
            </h3>
            <BarChart evaluations={chartEvaluations} />
          </div>
        </div>

        {/* Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Strengths */}
          <div className="glass rounded-2xl border border-emerald-500/20 p-6 bg-gradient-to-br from-emerald-500/5 to-transparent">
            <h3 className="font-semibold text-emerald-400 mb-4 flex items-center gap-2">
              <TrendingUp size={18} />
              Strength Areas
            </h3>
            <ul className="space-y-3">
              {strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-emerald-400 text-xs font-bold">{i + 1}</span>
                  </div>
                  {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div className="glass rounded-2xl border border-amber-500/20 p-6 bg-gradient-to-br from-amber-500/5 to-transparent">
            <h3 className="font-semibold text-amber-400 mb-4 flex items-center gap-2">
              <AlertTriangle size={18} />
              Weak Areas
            </h3>
            <ul className="space-y-3">
              {weaknesses.map((w, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                  <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-amber-400 text-xs font-bold">{i + 1}</span>
                  </div>
                  {w}
                </li>
              ))}
            </ul>
          </div>

          {/* Recommended Topics */}
          <div className="glass rounded-2xl border border-blue-500/20 p-6 bg-gradient-to-br from-blue-500/5 to-transparent">
            <h3 className="font-semibold text-blue-400 mb-4 flex items-center gap-2">
              <BookOpen size={18} />
              Recommended Topics
            </h3>
            <div className="flex flex-wrap gap-2">
              {recommendedTopics.map((topic, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-medium"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>

          {/* Improvements */}
          <div className="glass rounded-2xl border border-purple-500/20 p-6 bg-gradient-to-br from-purple-500/5 to-transparent">
            <h3 className="font-semibold text-purple-400 mb-4 flex items-center gap-2">
              <Lightbulb size={18} />
              Improvement Suggestions
            </h3>
            <ul className="space-y-3">
              {improvements.map((imp, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                  <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Lightbulb size={10} className="text-purple-400" />
                  </div>
                  {imp}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Coming Soon Banner */}
        <div className="glass rounded-2xl border border-slate-700/50 p-5 mb-6">
          <p className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-3">Upcoming Features</p>
          <div className="flex flex-wrap gap-3">
            {roadmapItems.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="opacity-50 pointer-events-none flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 text-xs"
              >
                <Icon size={14} />
                {label}
                <span className="text-slate-600 text-xs">Soon</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl glass border border-slate-700 text-slate-300 font-semibold hover:border-slate-600 hover:text-white transition-all duration-300 hover:scale-[1.01] cursor-pointer"
          >
            <Download size={18} />
            Print / Save as PDF
          </button>

          <button
            onClick={onReset}
            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold hover:opacity-90 transition-all duration-300 hover:scale-[1.01] shadow-lg shadow-blue-500/20 cursor-pointer"
          >
            <RotateCcw size={18} />
            Start New Interview
          </button>
        </div>
      </div>
    </div>
  );
}
