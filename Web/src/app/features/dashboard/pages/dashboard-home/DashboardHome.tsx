import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../../core/auth/AuthProvider';
import { paths } from '../../../../core/paths';
import { Page } from '../../../../layout/page/Page';
import { AskButton, AskPanel } from '../../../../shared/components/ask-panel/AskPanel';
import { ButtonLink } from '../../../../shared/components/button/Button';
import { PageHeader } from '../../../../shared/components/page-header/PageHeader';
import { SubjectMark } from '../../../../shared/components/subject-mark/SubjectMark';
import { sampleSubjects } from '../../../../shared/subjects';
import { cx } from '../../../../shared/utils/cx';
import { PendingTasks } from '../../components/PendingTasks';
import { StudyStreak, StudyTime } from '../../components/StudyActivity';
import { comingUp, currentPath, dashboardAnswers } from '../../dashboard-data';

function greeting(hour: number) {
  if (hour < 12) return 'Good morning';
  return hour < 18 ? 'Good afternoon' : 'Good evening';
}

function ComingUp() {
  return (
    <section aria-labelledby="coming-up" className="card overflow-hidden">
      <h2 id="coming-up" className="px-5 pb-4 pt-5 text-heading">Coming up</h2>
      {comingUp.map((item) => (
        <Link key={item.title} to={paths.mockTests} className="flex items-baseline gap-3.5 border-t px-5 py-3.5 hover:bg-paper">
          <SubjectMark color={sampleSubjects[item.subject]} />
          <span>
            <span className="block text-caption font-semibold">{item.when}</span>
            <strong className="block">{item.title}</strong>
            <span className="text-label text-muted">{item.detail}</span>
          </span>
        </Link>
      ))}
    </section>
  );
}

function PathProgress() {
  return (
    <section aria-labelledby="current-path" className="card flex flex-wrap items-center justify-between gap-5 p-6">
      <div className="flex-1 basis-64">
        <h2 id="current-path" className="text-heading">{currentPath.name}</h2>
        <p className="mt-1 text-label text-muted">{currentPath.detail}</p>
      </div>
      <div
        role="img"
        aria-label={`${currentPath.finished} of ${currentPath.total} stages finished`}
        className="flex flex-[2] basis-64 gap-1.5"
      >
        {Array.from({ length: currentPath.total }, (_, index) => (
          <span
            key={index}
            className={cx(
              'h-2 flex-1 rounded-sm',
              index < currentPath.finished ? 'bg-accent' : index === currentPath.finished ? 'bg-accent-light' : 'bg-line',
            )}
          />
        ))}
      </div>
      <ButtonLink to={paths.studyPath}>Continue</ButtonLink>
    </section>
  );
}

export function DashboardHome() {
  const { user } = useAuth();
  const [asking, setAsking] = useState(false);
  const name = user?.name.trim().split(/\s+/)[0] || 'there';

  return (
    <Page panel={asking && <AskPanel samples={dashboardAnswers} onClose={() => setAsking(false)} />}>
      <PageHeader title={`${greeting(new Date().getHours())}, ${name}`}>
        <AskButton open={asking} onClick={() => setAsking(!asking)} />
      </PageHeader>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <StudyTime />
        <StudyStreak />
        <PendingTasks />
        <ComingUp />
      </div>
      <PathProgress />
    </Page>
  );
}
