import { Link } from 'react-router-dom';
import { useAuth } from '../../../../core/auth/AuthProvider';
import { fileCount, notebookListPath, notebookPath } from '../../../notebook/notebook-api';
import { useNotebookList } from '../../../notebook/useNotebookList';

const goalProgress = 65;
const stats = [
  { label: 'Study Streak', value: '7 Days', hint: 'Keep it going' },
  { label: 'This Week', value: '12.5 hrs', hint: 'Focused study' },
  { label: 'Quiz Average', value: '88%', hint: 'Last 5 quizzes' },
];
export function DashboardHome() {
  const { user } = useAuth();
  const { notebooks, error, retry } = useNotebookList();
  const greetingName = user?.name.trim().split(/\s+/)[0] || 'there';

  return (
    <div className="px-6 lg:px-8 py-6 max-w-7xl mx-auto">
      {/* Top links */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-6 text-sm font-medium text-slate-500">
          <span className="text-slate-900">Documents</span>
          <span>Notes</span>
          <span>Flashcards</span>
        </div>
        <div className="flex items-center gap-3 text-slate-400">
          <span className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-xs">🔔</span>
          <span className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-xs">🤖</span>
          <span className="w-8 h-8 rounded-full bg-tila-brandSoft text-tila-brand flex items-center justify-center text-xs font-bold">
            {greetingName.charAt(0).toUpperCase()}
          </span>
        </div>
      </div>

      <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
        Good morning, {greetingName}. Ready to master RAG today?
      </h1>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-600">
        <span>Current Goal: <strong className="text-slate-900">Become an AI Engineer</strong></span>
        <div className="flex-1 min-w-[180px] max-w-md h-2 rounded-full bg-slate-200 overflow-hidden">
          <div className="h-full bg-tila-brand rounded-full" style={{ width: `${goalProgress}%` }}></div>
        </div>
        <span className="text-slate-500">{goalProgress}%</span>
      </div>

      <div className="mt-8 grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="xl:col-span-2 space-y-6">
          {/* Study card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-tila-brand to-tila-brandLight text-white p-6 shadow-lg">
            <div className="inline-flex items-center gap-2 text-xs font-semibold bg-white/15 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300"></span>
              In Progress
            </div>
            <h2 className="mt-4 text-2xl font-bold">Retrieval-Augmented Generation</h2>
            <p className="mt-2 text-sm text-white/85 max-w-xl">
              Module 4: Advanced Chunking Strategies and Vector Search Optimization.
            </p>
            <button
              type="button"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white text-tila-brand font-semibold text-sm px-4 py-2.5"
            >
              Resume Study →
            </button>
            <div className="pointer-events-none absolute -right-6 -bottom-8 w-40 h-40 rounded-full bg-white/10 blur-2xl"></div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-white rounded-2xl border border-slate-200 p-4">
                <div className="text-xs font-medium text-slate-500">{stat.label}</div>
                <div className="mt-2 text-2xl font-bold text-slate-900">{stat.value}</div>
                <div className="mt-1 text-xs text-slate-400">{stat.hint}</div>
              </div>
            ))}
          </div>

          {/* Recent notebooks */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-slate-900">Recent Notebooks</h3>
              <Link to={notebookListPath} className="text-sm font-semibold text-tila-brand">View all</Link>
            </div>
            {error ? (
              <p role="alert" className="text-sm text-slate-600">
                Could not load notebooks.{' '}
                <button onClick={retry} className="font-semibold text-tila-brand">Try again</button>
              </p>
            ) : !notebooks ? <p role="status">Loading notebooks…</p> : notebooks.length === 0 ? (
              <p className="text-sm text-slate-600">
                No notebooks yet.{' '}
                <Link to={`${notebookListPath}/new`} className="font-semibold text-tila-brand">Create a notebook</Link>
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {notebooks.slice(0, 3).map((notebook) => (
                  <Link key={notebook.id} to={notebookPath(notebook.id)} className="rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-tila-brand">
                    <div className="break-words font-semibold text-slate-900">{notebook.title}</div>
                    <div className="mt-1 text-xs text-slate-600">{fileCount(notebook.documentCount)}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <div className="rounded-2xl bg-tila-insight border border-purple-100 p-5">
            <div className="text-sm font-bold text-slate-900">AI Insight</div>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              You’re struggling with <strong>vector similarity</strong>. Review these concepts before your next quiz.
            </p>
            <div className="mt-4 space-y-2">
              <button type="button" className="w-full text-left bg-white rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 border border-purple-100">
                Cosine Similarity →
              </button>
              <button type="button" className="w-full text-left bg-white rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 border border-purple-100">
                Dot Product Basics →
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5">
            <div className="text-sm font-bold text-slate-900">Upcoming</div>
            <div className="mt-3 text-xs font-semibold text-tila-brand">Tomorrow, 10:00 AM</div>
            <div className="mt-1 font-semibold text-slate-900">Mock Test: Embeddings</div>
            <div className="mt-1 text-xs text-slate-500">30 mins · 25 questions</div>
            <button type="button" className="mt-4 text-sm font-semibold text-tila-brand">View Calendar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
