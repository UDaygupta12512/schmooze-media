import { useState, useEffect } from 'react';
import { getIdea } from '../lib/api';
import type { Idea } from '../lib/database.types';
import {
  ArrowLeft,
  Users,
  TrendingUp,
  Target,
  Code,
  AlertTriangle,
  DollarSign,
  Loader2,
  CheckCircle2,
  Lightbulb
} from 'lucide-react';

interface IdeaDetailProps {
  id: string;
  onBack: () => void;
}

export function IdeaDetail({ id, onBack }: IdeaDetailProps) {
  const [idea, setIdea] = useState<Idea | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadIdea = async () => {
      try {
        setLoading(true);
        const data = await getIdea(id);
        setIdea(data);
        setError('');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load idea');
      } finally {
        setLoading(false);
      }
    };

    loadIdea();
  }, [id]);

  const getRiskColor = (risk: string | null) => {
    switch (risk) {
      case 'Low': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'Medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      case 'High': return 'text-red-400 bg-red-500/10 border-red-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const getScoreColor = (score: number | null) => {
    if (score == null) return 'from-slate-500 to-slate-600';
    if (score >= 70) return 'from-green-500 to-emerald-600';
    if (score >= 40) return 'from-yellow-500 to-orange-600';
    return 'from-red-500 to-rose-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-400 text-lg">Loading analysis...</p>
        </div>
      </div>
    );
  }

  if (error || !idea) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">{error || 'Idea not found'}</p>
          <button
            onClick={onBack}
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-300 hover:text-white mb-8 transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </button>

        <div className="bg-white/5 backdrop-blur-lg rounded-3xl border border-white/10 p-8 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
                {idea.title}
              </h1>
              <p className="text-slate-300 text-lg leading-relaxed">
                {idea.description}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            <div className={`p-6 rounded-2xl border ${getRiskColor(idea.risk_level)}`}>
              <div className="flex items-center gap-3 mb-2">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="text-lg font-semibold">Risk Level</h3>
              </div>
              <p className="text-3xl font-bold">{idea.risk_level || 'Unknown'}</p>
            </div>

            <div className={`p-6 rounded-2xl bg-gradient-to-br ${getScoreColor(idea.profitability_score)}`}>
              <div className="flex items-center gap-3 mb-2 text-white">
                <DollarSign className="w-6 h-6" />
                <h3 className="text-lg font-semibold">Profitability Score</h3>
              </div>
              <p className="text-3xl font-bold text-white">{idea.profitability_score ?? 'N/A'}/100</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Lightbulb className="w-6 h-6 text-blue-400" />
              </div>
              <h2 className="text-2xl font-bold text-white">Problem Statement</h2>
            </div>
            <p className="text-slate-300 text-lg leading-relaxed">
              {idea.problem || 'No problem statement available'}
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Users className="w-6 h-6 text-purple-400" />
              </div>
              <h2 className="text-2xl font-bold text-white">Customer Persona</h2>
            </div>
            <p className="text-slate-300 text-lg leading-relaxed">
              {idea.customer || 'No customer persona available'}
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-white">Market Overview</h2>
            </div>
            <p className="text-slate-300 text-lg leading-relaxed">
              {idea.market || 'No market overview available'}
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <Target className="w-6 h-6 text-red-400" />
              </div>
              <h2 className="text-2xl font-bold text-white">Competitors</h2>
            </div>
            <div className="space-y-4">
              {idea.competitors && Array.isArray(idea.competitors) && idea.competitors.length > 0 ? (
                idea.competitors.map((competitor, index) => (
                  <div
                    key={index}
                    className="p-5 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-all"
                  >
                    <h3 className="text-lg font-semibold text-white mb-2">
                      {competitor.name}
                    </h3>
                    <p className="text-slate-300 leading-relaxed">
                      {competitor.differentiation}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-slate-400">No competitors identified</p>
              )}
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-cyan-500/20 rounded-lg">
                <Code className="w-6 h-6 text-cyan-400" />
              </div>
              <h2 className="text-2xl font-bold text-white">Suggested Tech Stack</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {idea.tech_stack && idea.tech_stack.length > 0 ? (
                idea.tech_stack.map((tech, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-4 py-2.5 bg-cyan-500/10 border border-cyan-500/20 rounded-lg"
                  >
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    <span className="text-cyan-300 font-medium">{tech}</span>
                  </div>
                ))
              ) : (
                <p className="text-slate-400">No tech stack suggested</p>
              )}
            </div>
          </div>

          {idea.justification && (
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-8">
              <h2 className="text-2xl font-bold text-white mb-4">AI Justification</h2>
              <p className="text-slate-300 text-lg leading-relaxed">
                {idea.justification}
              </p>
            </div>
          )}
        </div>

        <div className="mt-8 text-center text-slate-500 text-sm">
          Analyzed on {new Date(idea.created_at).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      </div>
    </div>
  );
}
