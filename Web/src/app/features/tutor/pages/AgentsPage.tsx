import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { paths } from '../../../core/paths';
import { Page } from '../../../layout/page/Page';
import { TutorCard } from '../components/TutorCard';
import { TutorHeader } from '../components/TutorHeader';
import { starterTutors, tutors } from '../tutor-data';

const grid = 'grid gap-5 md:grid-cols-2 xl:grid-cols-3';

export function AgentsPage() {
  return (
    <Page>
      <TutorHeader tab="Agents" />
      <section aria-labelledby="ready" className="space-y-4">
        <h2 id="ready" className="text-heading">Ready to use</h2>
        <div className={grid}>
          {starterTutors.map((tutor) => <TutorCard key={tutor.id} tutor={tutor} />)}
        </div>
      </section>
      <section aria-labelledby="yours" className="space-y-4">
        <h2 id="yours" className="text-heading">Made by you</h2>
        <div className={grid}>
          {tutors.filter((tutor) => tutor.subject).map((tutor) => <TutorCard key={tutor.id} tutor={tutor} />)}
          <Link
            to={paths.newAgent}
            className="flex min-h-[220px] flex-col justify-end gap-2.5 rounded-card border border-dashed border-field p-6 hover:bg-paper"
          >
            <Plus size={28} />
            <strong className="text-heading">Create an agent</strong>
            <span className="text-muted">Pick one subject, choose its skills and tell it how to teach you.</span>
          </Link>
        </div>
      </section>
    </Page>
  );
}
