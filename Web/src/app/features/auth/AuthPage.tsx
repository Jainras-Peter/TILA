import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthProvider';
import { Wordmark } from '../../shared/components/wordmark/Wordmark';
import './AuthPage.css';

function AuthField({ name, label, autoComplete, type = 'text', minLength, pattern }: {
  name: string;
  label: string;
  autoComplete: string;
  type?: string;
  minLength?: number;
  pattern?: string;
}) {
  return (
    <div className="auth-page__field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} autoComplete={autoComplete}
        required minLength={minLength} pattern={pattern}
        aria-describedby={autoComplete === 'new-password' ? 'password-hint' : undefined}
      />
      {autoComplete === 'new-password' && (
        <p id="password-hint" className="auth-page__hint">At least 8 characters.</p>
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
    <div className="tila-public auth-page">
      <header className="auth-page__header">
        <div className="auth-page__header-inner">
          <Wordmark />
        </div>
      </header>

      <main className="auth-page__layout">
        <section className="auth-page__panel" aria-labelledby="auth-title">
          <h1 id="auth-title">{isRegistration ? 'Create account' : 'Log in'}</h1>
          {!isRegistration && <p className="auth-page__intro">Log in with your username.</p>}
          <form className="auth-page__form" onSubmit={submit}>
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
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button type="submit" disabled={submitting} className="auth-page__submit">
              {submitting ? progress : action}
            </button>
          </form>
          <p className="auth-page__alternate">
            {isRegistration ? 'Already have an account? ' : 'New to Tila? '}
            <Link to={isRegistration ? '/auth/login' : '/auth/register'}>
              {isRegistration ? 'Log in' : 'Create account'}
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
