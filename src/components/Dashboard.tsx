import { useState, useEffect } from 'react';
import { getIdeas, deleteIdea } from '../lib/api';
import type { Idea } from '../lib/database.types';
import { TrendingUp, Calendar, Target, Trash2, Eye, Plus, Loader2 } from 'lucide-react';

interface DashboardProps {
  onViewIdea: (id: string) => void;
  onNewIdea: () => void;
}

export function Dashboard({ onViewIdea, onNewIdea }: DashboardProps) {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadIdeas = async () => {
    try {
      setLoading(true);
      const data = await getIdeas();
      setIdeas(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ideas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIdeas();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this idea?')) return;

    try {
      await deleteIdea(id);
      setIdeas((previous) => previous.filter((idea) => idea.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete idea');
    }
  };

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-5xl font-bold text-white mb-3 tracking-tight">
              Your Startup Ideas
            </h1>
            <p className="text-xl text-slate-300">
              {ideas.length} {ideas.length === 1 ? 'idea' : 'ideas'} analyzed
            </p>
          </div>
          <button
            onClick={onNewIdea}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3.5 rounded-xl font-semibold shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:scale-105 transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
            New Idea
          </button>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
            <p className="text-slate-400 text-lg">Loading your ideas...</p>
          </div>
        )}

        {error && (
          <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl mb-8">
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {!loading && ideas.length === 0 && (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-800 rounded-full mb-6">
              <Target className="w-10 h-10 text-slate-600" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">No ideas yet</h2>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">
              Start validating your startup ideas with AI-powered analysis
            </p>
            <button
              onClick={onNewIdea}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3.5 rounded-xl font-semibold shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:scale-105 transition-all duration-200"
            >
              <Plus className="w-5 h-5" />
              Submit Your First Idea
            </button>
          </div>
        )}

        {!loading && ideas.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ideas.map((idea) => (
              <div
                key={idea.id}
                className="group bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-6 hover:bg-white/10 hover:border-white/20 transition-all duration-300 cursor-pointer"
                onClick={() => onViewIdea(idea.id)}
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-2 flex-1">
                    {idea.title}
                  </h3>
                  <button
                    onClick={(e) => handleDelete(idea.id, e)}
                    className="ml-2 p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-slate-300 text-sm mb-6 line-clamp-3">
                  {idea.description}
                </p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-400">Profitability</span>
                    </div>
                    <div className={`px-3 py-1.5 rounded-lg font-bold text-sm bg-gradient-to-r ${getScoreColor(idea.profitability_score)}`}>
                      {idea.profitability_score ?? 'N/A'}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-400">Risk Level</span>
                    </div>
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${getRiskColor(idea.risk_level)}`}>
                      {idea.risk_level || 'Unknown'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-500 text-xs pt-3 border-t border-white/5">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(idea.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/5">
                  <button className="w-full flex items-center justify-center gap-2 text-blue-400 hover:text-blue-300 text-sm font-semibold transition-colors">
                    <Eye className="w-4 h-4" />
                    View Full Analysis
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
