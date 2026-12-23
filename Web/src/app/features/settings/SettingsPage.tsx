import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthProvider';
import { Page } from '../../layout/page/Page';
import { Button } from '../../shared/components/button/Button';
import { ChoiceRow, OptionButton } from '../../shared/components/form/Choice';
import { SelectField, TextField } from '../../shared/components/form/Field';
import { PageHeader } from '../../shared/components/page-header/PageHeader';
import { starterTutors } from '../tutor/tutor-data';

const sections = {
  account: { title: 'Account', description: 'How you sign in.' },
  information: { title: 'Your information', description: 'What Tila calls you, and the language it answers in.' },
  education: { title: 'Education', description: 'Agents use this to pitch explanations at your level.' },
  personalisation: { title: 'Personalisation', description: 'How Tila teaches and when it nudges you.' },
};

const answerLengths = [
  { name: 'Short', detail: 'The key idea and one source' },
  { name: 'Balanced', detail: 'An explanation with an example' },
  { name: 'Detailed', detail: 'Every step, with all sources' },
];

const reminders = [
  { name: 'Mock test reminders', detail: 'An hour before each test.', on: true },
  { name: 'Streak reminders', detail: 'At 20:00, if you have not studied that day.', on: true },
  { name: 'Weekly summary', detail: 'Every Sunday, by email.', on: false },
];

const row = 'grid gap-[18px] sm:grid-cols-2';

function Section({ id, children }: { id: keyof typeof sections; children: ReactNode }) {
  const { title, description } = sections[id];
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-4 flex-col gap-x-12 gap-y-5 border-t pt-8 lg:flex-row">
      <div className="space-y-2 lg:w-[240px] lg:shrink-0">
        <h2 id={`${id}-title`} className="text-heading">{title}</h2>
        <p className="max-w-[30ch] text-caption text-muted">{description}</p>
      </div>
      <div className="min-w-0 max-w-[700px] flex-1 space-y-[18px]">{children}</div>
    </section>
  );
}

function AccountActions() {
  const { logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');

  async function signOut() {
    setSigningOut(true);
    setError('');
    try {
      await logout();
    } catch {
      setError('Could not sign out. Try again.');
      setSigningOut(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2.5">
        <Button variant="secondary" disabled>Change password</Button>
        <Button variant="secondary" disabled={signingOut} onClick={signOut}>{signingOut ? 'Signing out…' : 'Sign out'}</Button>
        <Button variant="danger" disabled>Delete account</Button>
      </div>
      {error && <p role="alert" className="text-danger">{error}</p>}
    </>
  );
}

export function SettingsPage() {
  const { user } = useAuth();
  const [answerLength, setAnswerLength] = useState('Balanced');

  return (
    <Page>
      <div className="space-y-2.5">
        <PageHeader title="Settings"><Button disabled>Save changes</Button></PageHeader>
        <p className="text-caption text-muted">You can sign out here. Saving other changes isn’t available yet.</p>
        <nav aria-label="Settings sections" className="flex flex-wrap gap-x-7">
          {Object.entries(sections).map(([id, { title }]) => (
            <Link key={id} to={`#${id}`} className="inline-flex min-h-11 items-center font-semibold hover:text-accent">{title}</Link>
          ))}
        </nav>
      </div>

      <Section id="account">
        <div className={row}>
          <TextField label="Email" type="email" defaultValue={user?.email} />
          <TextField label="Username" defaultValue={user?.username} />
        </div>
        <AccountActions />
      </Section>

      <Section id="information">
        <div className={row}>
          <TextField label="Full name" defaultValue={user?.name} />
          <TextField label="What should Tila call you?" defaultValue={user?.name.trim().split(/\s+/)[0]} />
          <SelectField label="Language for answers" options={['English', 'Hindi', 'Tamil', 'Telugu', 'Bengali']} />
          <SelectField label="Time zone" options={['India (GMT+5:30)', 'United Kingdom (GMT)', 'Singapore (GMT+8)']} />
        </div>
      </Section>

      <Section id="education">
        <div className={row}>
          <SelectField label="Level" options={['Undergraduate', 'School', 'Postgraduate', 'Studying on my own']} />
          <TextField label="Course" defaultValue="BSc Physical Sciences" />
          <TextField label="School or university" defaultValue="City College" />
          <SelectField label="Year" options={['First year', 'Second year', 'Third year', 'Final year']} defaultValue="Second year" />
          <TextField label="Working towards" defaultValue="Semester 3 exams" />
          <TextField label="Exam date" type="date" defaultValue="2027-02-08" />
        </div>
      </Section>

      <Section id="personalisation">
        <fieldset>
          <legend className="field-label">Answer length</legend>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {answerLengths.map(({ name, detail }) => (
              <OptionButton
                key={name}
                selected={name === answerLength}
                onClick={() => setAnswerLength(name)}
                className="flex-col !items-start !gap-1 py-3.5"
              >
                <strong className="text-body">{name}</strong>
                <span className="font-normal text-muted">{detail}</span>
              </OptionButton>
            ))}
          </div>
        </fieldset>
        <div className={row}>
          <SelectField label="First agent in a new notebook" options={starterTutors.map((tutor) => tutor.name)} />
          <SelectField label="Daily study goal" options={['30 minutes', '60 minutes', '90 minutes', '2 hours']} defaultValue="60 minutes" />
        </div>
        <div className="card">
          {reminders.map(({ name, detail, on }) => (
            <ChoiceRow key={name} title={name} description={detail} defaultChecked={on} />
          ))}
        </div>
      </Section>
    </Page>
  );
}
