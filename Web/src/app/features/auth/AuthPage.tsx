import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthProvider';
import { paths } from '../../core/paths';
import { ApiError } from '../../core/services/api';
import { Button } from '../../shared/components/button/Button';
import { TextField } from '../../shared/components/form/Field';
import { Wordmark } from '../../shared/components/wordmark/Wordmark';
import { loginFields, registerFields } from './auth-fields';
import { FirstStepsPanel, StudyPathPanel } from './components/AuthPanels';

const loginCopy = {
  title: 'Log in',
  intro: 'Use your Tila username.',
  action: 'Log in',
  progress: 'Logging in…',
  rejected: 'That username and password don’t match. Check both and try again.',
  failed: 'Could not log you in. Try again.',
};

const registerCopy = {
  title: 'Create your account',
  intro: 'Then open your first notebook.',
  action: 'Create account',
  progress: 'Creating account…',
  rejected: 'That email or username may already be taken. Try another.',
  failed: 'Could not create your account. Try again.',
};

export function AuthPage({ isRegistration = false }: { isRegistration?: boolean }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', username: '', password: '' });
  const [checked, setChecked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fields = isRegistration ? registerFields : loginFields;
  const copy = isRegistration ? registerCopy : loginCopy;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setChecked(true);
    if (submitting || fields.some((field) => !field.pattern.test(values[field.name]))) return;

    setSubmitting(true);
    setError('');
    try {
      await (isRegistration ? auth.register(values) : auth.login(values));
      navigate(paths.dashboard, { replace: true });
    } catch (failure) {
      const rejected = failure instanceof ApiError && failure.status >= 400 && failure.status < 500;
      setError(rejected ? copy.rejected : copy.failed);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      <div className="flex min-w-0 flex-1 flex-col px-5 pb-10 pt-5 md:px-10">
        <header><Wordmark /></header>
        <main className="mx-auto w-full max-w-[400px] space-y-7 py-8 lg:my-auto">
          <div className="space-y-2">
            <h1 className="text-title">{copy.title}</h1>
            <p className="text-muted">{copy.intro}</p>
          </div>
          {error && (
            <p role="alert" className="rounded-control border border-danger-line bg-danger-soft px-4 py-3">{error}</p>
          )}
          <form noValidate className="space-y-4" onSubmit={submit}>
            {fields.map(({ name, label, type, autoComplete, pattern, hint, error: message }) => (
              <TextField
                key={name}
                name={name}
                label={label}
                type={name === 'password' && showPassword ? 'text' : type}
                autoComplete={autoComplete}
                value={values[name]}
                onChange={(event) => setValues({ ...values, [name]: event.target.value })}
                hint={hint}
                error={checked && !pattern.test(values[name]) ? message : undefined}
                trailing={name === 'password' && (
                  <Button
                    variant="quiet"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </Button>
                )}
              />
            ))}
            <Button type="submit" disabled={submitting} className="mt-1 min-h-12 w-full">
              {submitting ? copy.progress : copy.action}
            </Button>
          </form>
          <p className="text-muted">
            {isRegistration ? 'Already have an account? ' : 'New to Tila? '}
            <Link to={isRegistration ? paths.login : paths.register} className="link">
              {isRegistration ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </main>
      </div>
      <div className="hidden w-[54%] p-3 lg:block">
        <div className="relative flex h-full items-center justify-center overflow-hidden rounded-panel bg-accent p-14">
          {isRegistration ? <FirstStepsPanel /> : <StudyPathPanel />}
        </div>
      </div>
    </div>
  );
}
