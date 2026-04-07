import { useState } from 'react';
import { SubmitIdea } from './components/SubmitIdea';
import { Dashboard } from './components/Dashboard';
import { IdeaDetail } from './components/IdeaDetail';
import { getSupabaseConfigError } from './lib/api';

type View = 'submit' | 'dashboard' | 'detail';

function App() {
  const [currentView, setCurrentView] = useState<View>('submit');
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const configError = getSupabaseConfigError();

  if (configError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
        <div className="max-w-2xl w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-4">Configuration required</h1>
          <p className="text-slate-300 mb-6">{configError}</p>
          <div className="bg-black/30 border border-white/10 rounded-xl p-4 font-mono text-sm text-slate-200">
            <p>VITE_SUPABASE_URL=https://&lt;project-ref&gt;.supabase.co</p>
            <p>VITE_SUPABASE_ANON_KEY=&lt;your-anon-key&gt;</p>
          </div>
          <p className="text-slate-400 text-sm mt-5">
            After updating your .env values, restart the dev server.
          </p>
        </div>
      </div>
    );
  }

  const handleIdeaSubmitted = (id: string) => {
    setSelectedIdeaId(id);
    setCurrentView('detail');
  };

  const handleViewIdea = (id: string) => {
    setSelectedIdeaId(id);
    setCurrentView('detail');
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setSelectedIdeaId(null);
  };

  const handleNewIdea = () => {
    setCurrentView('submit');
    setSelectedIdeaId(null);
  };

  const handleViewDashboard = () => {
    setCurrentView('dashboard');
    setSelectedIdeaId(null);
  };

  if (currentView === 'submit') {
    return <SubmitIdea onSuccess={handleIdeaSubmitted} onViewDashboard={handleViewDashboard} />;
  }

  if (currentView === 'dashboard') {
    return <Dashboard onViewIdea={handleViewIdea} onNewIdea={handleNewIdea} />;
  }

  if (currentView === 'detail' && selectedIdeaId) {
    return <IdeaDetail id={selectedIdeaId} onBack={handleBackToDashboard} />;
  }

  return null;
}

export default App;
