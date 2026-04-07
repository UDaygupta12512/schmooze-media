import type { Idea } from './database.types';

const DATABASE_PROVIDER = (import.meta.env.VITE_DATABASE_PROVIDER ?? 'local').trim().toLowerCase();
const IS_SUPABASE_PROVIDER = DATABASE_PROVIDER === 'supabase';
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim();
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
const LOCAL_STORAGE_KEY = 'schmooze_ideas_v1';

function nowIso() {
  return new Date().toISOString();
}

function scoreText(text: string) {
  const lower = text.toLowerCase();
  const positiveSignals = ['recurring', 'subscription', 'b2b', 'automation', 'saas', 'enterprise'];
  const riskSignals = ['hardware', 'regulation', 'regulated', 'medical', 'crypto', 'fintech'];

  const positive = positiveSignals.reduce((acc, word) => acc + (lower.includes(word) ? 1 : 0), 0);
  const risks = riskSignals.reduce((acc, word) => acc + (lower.includes(word) ? 1 : 0), 0);

  const raw = 62 + positive * 6 - risks * 7;
  return Math.max(20, Math.min(92, raw));
}

function getRiskLevel(score: number): 'Low' | 'Medium' | 'High' {
  if (score >= 70) return 'Low';
  if (score >= 45) return 'Medium';
  return 'High';
}

function readLocalIdeas(): Idea[] {
  const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as Idea[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function writeLocalIdeas(ideas: Idea[]) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(ideas));
}

function analyzeIdeaLocally(title: string, description: string) {
  const profitability = scoreText(`${title} ${description}`);
  const riskLevel = getRiskLevel(profitability);

  return {
    problem: `Users struggle with ${title.toLowerCase()} workflows and need a simpler, faster solution.`,
    customer: 'Early adopters and small-to-mid businesses looking to improve productivity and reduce operational overhead.',
    market: 'Growing demand for AI-enabled products with clear ROI, especially in workflow automation and decision support.',
    competitors: [
      { name: 'Incumbent tools', differentiation: 'Your edge is tighter automation and a simpler onboarding experience.' },
      { name: 'Manual processes', differentiation: 'Replacing manual effort with repeatable AI-assisted flows reduces time and errors.' },
      { name: 'Point solution startups', differentiation: 'Position as an integrated platform instead of a narrow single-feature utility.' },
    ],
    tech_stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    risk_level: riskLevel,
    profitability_score: profitability,
    justification: 'Local analysis mode generated this estimate based on idea keywords and common startup heuristics.',
  };
}

function sortByCreatedAtDesc(ideas: Idea[]) {
  return [...ideas].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

function normalizeIdeaInput(title: string, description: string) {
  const normalizedTitle = title.trim();
  const normalizedDescription = description.trim();

  if (!normalizedTitle || !normalizedDescription) {
    throw new Error('Title and description are required.');
  }

  return {
    title: normalizedTitle,
    description: normalizedDescription,
  };
}

export function getSupabaseConfigError(): string | null {
  if (!['supabase', 'local'].includes(DATABASE_PROVIDER)) {
    return 'VITE_DATABASE_PROVIDER must be either "supabase" or "local".';
  }

  if (!IS_SUPABASE_PROVIDER) {
    return null;
  }

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return 'Supabase configuration is missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.';
  }

  try {
    const parsedUrl = new URL(SUPABASE_URL);
    if (!parsedUrl.hostname.endsWith('supabase.co')) {
      return 'VITE_SUPABASE_URL must point to your Supabase project URL (https://<project-ref>.supabase.co).';
    }
  } catch {
    return 'VITE_SUPABASE_URL is not a valid URL. Use https://<project-ref>.supabase.co.';
  }

  return null;
}

function checkEnv() {
  const error = getSupabaseConfigError();
  if (error) {
    throw new Error(error);
  }
}

function buildApiUrl() {
  checkEnv();
  return `${SUPABASE_URL}/functions/v1/analyze-idea`;
}

function buildHeaders() {
  checkEnv();
  return {
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };
}

async function handleResponseError(response: Response, defaultMessage: string) {
  try {
    const error = await response.json();
    throw new Error(error.error || defaultMessage);
  } catch (e) {
    if (e instanceof Error && e.message !== 'Unexpected end of JSON input' && e.message !== 'Failed to fetch' && !e.message.startsWith('Unexpected token')) {
      throw e;
    }
    throw new Error(`${defaultMessage}: ${response.status} ${response.statusText}`);
  }
}

export async function submitIdea(title: string, description: string): Promise<Idea> {
  const normalized = normalizeIdeaInput(title, description);

  if (!IS_SUPABASE_PROVIDER) {
    const analysis = analyzeIdeaLocally(normalized.title, normalized.description);
    const now = nowIso();

    const idea: Idea = {
      id: crypto.randomUUID(),
      title: normalized.title,
      description: normalized.description,
      created_at: now,
      updated_at: now,
      ...analysis,
    };

    const ideas = readLocalIdeas();
    writeLocalIdeas([idea, ...ideas]);
    return idea;
  }

  const response = await fetch(buildApiUrl(), {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(normalized),
  });

  if (!response.ok) {
    await handleResponseError(response, 'Failed to submit idea');
  }

  return response.json();
}

export async function getIdeas(): Promise<Idea[]> {
  if (!IS_SUPABASE_PROVIDER) {
    return sortByCreatedAtDesc(readLocalIdeas());
  }

  const response = await fetch(buildApiUrl(), {
    headers: buildHeaders(),
  });

  if (!response.ok) {
    await handleResponseError(response, 'Failed to fetch ideas');
  }

  return response.json();
}

export async function getIdea(id: string): Promise<Idea> {
  if (!IS_SUPABASE_PROVIDER) {
    const idea = readLocalIdeas().find((item) => item.id === id);
    if (!idea) {
      throw new Error('Idea not found');
    }
    return idea;
  }

  const response = await fetch(`${buildApiUrl()}/${id}`, {
    headers: buildHeaders(),
  });

  if (!response.ok) {
    await handleResponseError(response, 'Failed to fetch idea');
  }

  return response.json();
}

export async function deleteIdea(id: string): Promise<void> {
  if (!IS_SUPABASE_PROVIDER) {
    const ideas = readLocalIdeas();
    writeLocalIdeas(ideas.filter((item) => item.id !== id));
    return;
  }

  const response = await fetch(`${buildApiUrl()}/${id}`, {
    method: 'DELETE',
    headers: buildHeaders(),
  });

  if (!response.ok) {
    await handleResponseError(response, 'Failed to delete idea');
  }
}
