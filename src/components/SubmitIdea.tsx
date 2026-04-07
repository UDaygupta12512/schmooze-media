import { useState } from 'react';
import { submitIdea } from '../lib/api';
import { Lightbulb, Loader2, List } from 'lucide-react';

interface SubmitIdeaProps {
  onSuccess: (id: string) => void;
  onViewDashboard?: () => void;
}

export function SubmitIdea({ onSuccess, onViewDashboard }: SubmitIdeaProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const idea = await submitIdea(title, description);
      setTitle('');
      setDescription('');
      onSuccess(idea.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit idea');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-4xl mx-auto px-4 py-16">
        {onViewDashboard && (
          <div className="flex justify-end mb-6">
            <button
              onClick={onViewDashboard}
              className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
            >
              <List className="w-5 h-5" />
              View All Ideas
            </button>
          </div>
        )}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl mb-6 shadow-lg shadow-blue-500/30">
            <Lightbulb className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">
            AI Startup Idea Validator
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Submit your startup idea and receive comprehensive AI-powered analysis in seconds
          </p>
        </div>

        <div className="bg-white/5 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/10 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-white mb-3">
                Startup Idea Title
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="e.g., AI-Powered Personal Finance Assistant"
                className="w-full px-4 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-white mb-3">
                Detailed Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={8}
                placeholder="Describe your startup idea in detail. Include the problem you're solving, target audience, and how your solution works..."
                className="w-full px-4 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
              />
            </div>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all duration-200 flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing Your Idea...
                </>
              ) : (
                'Analyze Idea'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-400 mt-8 text-sm">
          Powered by advanced AI technology to provide insights on market viability, competitors, and profitability
        </p>
      </div>
    </div>
  );
}
