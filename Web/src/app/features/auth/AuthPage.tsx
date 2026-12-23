import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthProvider';

const fieldClass = 'w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-tila-brand/40 focus:border-tila-brand';

function AuthField({ name, label, autoComplete, type = 'text', minLength, pattern }: {
  name: string;
  label: string;
  autoComplete: string;
  type?: string;
  minLength?: number;
  pattern?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} autoComplete={autoComplete}
        required minLength={minLength} pattern={pattern} className={fieldClass}
        aria-describedby={autoComplete === 'new-password' ? 'password-hint' : undefined}
      />
      {autoComplete === 'new-password' && (
        <p id="password-hint" className="mt-1 text-xs text-slate-400">At least 8 characters.</p>
      )}
    </div>
  );
}

export function AuthPage({ isRegistration = false }: { isRegistration?: boolean }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const action = isRegistration ? 'Sign up' : 'Log in';
  const progress = isRegistration ? 'Creating account…' : 'Signing in…';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const fields = new FormData(event.currentTarget);
    const username = String(fields.get('username'));
    const password = String(fields.get('password'));
    setSubmitting(true);
    setError('');
    try {
      if (isRegistration) {
        await auth.register({
          username,
          password,
          name: String(fields.get('name')),
          email: String(fields.get('email')),
        });
      } else {
        await auth.login({ username, password });
      }
      navigate('/dashboard', { replace: true });
    } catch {
      setError(isRegistration
        ? 'Could not create account. Email or username may already be taken.'
        : 'Invalid username or password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-2 mb-8">
          <span className="w-9 h-9 rounded-lg bg-tila-brand text-white font-bold flex items-center justify-center">T</span>
          <span className="text-xl font-bold text-slate-900">TILA</span>
        </Link>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <h1 className="text-2xl font-bold text-slate-900">{isRegistration ? 'Create account' : 'Log in'}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {isRegistration ? 'Start learning with TILA in a minute.' : 'Welcome back. Continue learning with your username.'}
          </p>
          <form className="mt-6 space-y-4" onSubmit={submit}>
            {isRegistration && (
              <>
                <AuthField name="name" label="Name" autoComplete="name" />
                <AuthField name="email" label="Email" type="email" autoComplete="email" />
              </>
            )}
            <AuthField name="username" label="Username" autoComplete="username" minLength={3}
              pattern={isRegistration ? '[a-zA-Z0-9_]+' : undefined}
            />
            <AuthField name="password" label="Password" type="password" minLength={8}
              autoComplete={isRegistration ? 'new-password' : 'current-password'}
            />
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={submitting}
              className="w-full rounded-xl bg-tila-brand text-white font-semibold py-2.5 hover:bg-tila-brandHover disabled:opacity-60 transition-colors"
            >
              {submitting ? progress : action}
            </button>
          </form>
          <p className="mt-6 text-sm text-slate-500 text-center">
            {isRegistration ? 'Already have an account? ' : 'New to TILA? '}
            <Link to={isRegistration ? '/auth/login' : '/auth/register'} className="text-tila-brand font-semibold hover:underline">
              {isRegistration ? 'Log in' : 'Sign up'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
