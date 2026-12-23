import { Plus } from 'lucide-react';
import { paths } from '../../../core/paths';
import { Avatar } from '../../../shared/components/avatar/Avatar';
import { ButtonLink } from '../../../shared/components/button/Button';
import { ChipList } from '../../../shared/components/chip/Chip';
import { SubjectMark } from '../../../shared/components/subject-mark/SubjectMark';
import { sampleSubjects } from '../../../shared/subjects';
import { everySubject, skillsFor, type Tutor } from '../tutor-data';

function skillGroups(tutor: Tutor) {
  const skills = skillsFor(tutor.id);
  const groupOf = (skill: (typeof skills)[number]) => tutor.subject ?? skill.subject;
  // The skills that work everywhere come first.
  const subjects = [...new Set(skills.map(groupOf))]
    .sort((a, b) => Number(b === everySubject) - Number(a === everySubject));
  return subjects.map((subject) => ({
    subject,
    names: skills.filter((skill) => groupOf(skill) === subject).map((skill) => skill.name),
  }));
}

export function TutorCard({ tutor }: { tutor: Tutor }) {
  return (
    <article className="card flex flex-col gap-[18px] p-6">
      <div className="flex items-center gap-3.5">
        <Avatar name={tutor.name} size="lg" />
        <h3 className="text-heading">{tutor.name}</h3>
      </div>
      <p className="text-muted">{tutor.summary}</p>
      {skillGroups(tutor).map(({ subject, names }) => (
        <div key={subject} className="space-y-2">
          <p className="flex items-center gap-2 text-caption font-semibold">
            {subject === everySubject ? 'In every subject' : (
              <>
                <SubjectMark color={sampleSubjects[subject]} />
                {tutor.subject ? subject : `Only in ${subject}`}
              </>
            )}
          </p>
          <ChipList items={names} />
        </div>
      ))}
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        <ButtonLink to={paths.notebooks} aria-label={`Study with ${tutor.name}`}>Study</ButtonLink>
        {tutor.subject ? (
          <ButtonLink to={paths.agent(tutor.id)} variant="secondary" aria-label={`Edit ${tutor.name}`}>Edit</ButtonLink>
        ) : (
          <ButtonLink to={paths.skills} variant="secondary" aria-label={`Add a skill to ${tutor.name}`}>
            <Plus size={18} />Add a skill
          </ButtonLink>
        )}
      </div>
    </article>
  );
}
