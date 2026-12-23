import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createNotebook, notebookListPath, notebookPath } from '../../notebook-api';

export function NewNotebookPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !title.trim()) return;
    setSaving(true);
    setError('');
    try {
      const notebook = await createNotebook(title.trim());
      navigate(notebookPath(notebook.id), { replace: true });
    } catch {
      setError('Could not create the notebook. Try again.');
      setSaving(false);
    }
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-8 sm:px-8">
      <Link to={notebookListPath} className="text-sm font-semibold text-tila-brand">← My Notebooks</Link>
      <h1 className="mb-6 mt-4 text-3xl font-bold tracking-tight">New notebook</h1>
      <form className="rounded-2xl border border-slate-200 bg-white p-6" onSubmit={submit}>
        <label htmlFor="subject-title" className="block text-sm font-semibold">Subject name</label>
        <input
          id="subject-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          maxLength={120}
          placeholder="For example, Physics"
          className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5"
        />
        {error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="submit" disabled={saving || !title.trim()} className="rounded-xl bg-tila-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-tila-brandHover disabled:opacity-50">
            {saving ? 'Creating…' : 'Create notebook'}
          </button>
          <Link to={notebookListPath} className="text-sm font-medium text-slate-700">Cancel</Link>
        </div>
      </form>
    </section>
  );
}
