import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Page } from '../../../layout/page/Page';
import { Button } from '../../../shared/components/button/Button';
import { SubjectMark } from '../../../shared/components/subject-mark/SubjectMark';
import { sampleSubjectNames, sampleSubjects } from '../../../shared/subjects';
import { cx } from '../../../shared/utils/cx';
import { SkillForm } from '../components/SkillForm';
import { TutorHeader } from '../components/TutorHeader';
import { everySubject, skills, tutors, type Skill } from '../tutor-data';

function tutorNames(skill: Skill) {
  return tutors.filter((tutor) => skill.tutorIds.includes(tutor.id)).map((tutor) => tutor.name).join(', ')
    || 'No agent has it yet';
}

export function SkillsPage() {
  const [items, setItems] = useState(skills);
  const [selectedId, setSelectedId] = useState(skills[0].id);
  const selected = items.find((skill) => skill.id === selectedId);

  function add() {
    const skill: Skill = {
      id: crypto.randomUUID(), subject: everySubject, name: '', when: '', instructions: '', tutorIds: [],
    };
    setItems([...items, skill]);
    setSelectedId(skill.id);
  }

  function remove(id: string) {
    const rest = items.filter((skill) => skill.id !== id);
    setItems(rest);
    setSelectedId(rest[0]?.id ?? '');
  }

  return (
    <Page>
      <TutorHeader tab="Skills" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[58ch]">
          A skill is one thing an agent knows how to do. Tie it to a subject, or let it work everywhere.
        </p>
        <Button onClick={add}><Plus size={18} />New skill</Button>
      </div>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="space-y-5 lg:w-[300px] lg:shrink-0">
          {[...sampleSubjectNames, everySubject].map((subject) => {
            const group = items.filter((skill) => skill.subject === subject);
            if (!group.length) return null;
            return (
              <section key={subject} aria-label={subject} className="space-y-1.5">
                <h2 className="flex items-center gap-2.5 font-semibold">
                  {subject in sampleSubjects && <SubjectMark color={sampleSubjects[subject as keyof typeof sampleSubjects]} />}
                  {subject}
                </h2>
                {group.map((skill) => (
                  <button
                    key={skill.id}
                    type="button"
                    aria-pressed={skill.id === selectedId}
                    onClick={() => setSelectedId(skill.id)}
                    className={cx(
                      'block w-full rounded-control border px-3.5 py-2.5 text-left',
                      skill.id === selectedId ? 'border-accent bg-accent-soft' : 'border-transparent hover:bg-fill',
                    )}
                  >
                    <strong className="block">{skill.name || 'New skill'}</strong>
                    <span className="block text-caption text-muted">{tutorNames(skill)}</span>
                  </button>
                ))}
              </section>
            );
          })}
        </div>
        <div className="min-w-0 flex-1">
          {selected ? (
            <SkillForm
              key={selected.id}
              skill={selected}
              onSave={(saved) => setItems(items.map((skill) => (skill.id === saved.id ? saved : skill)))}
              onDelete={() => remove(selected.id)}
            />
          ) : <p className="text-muted">No skills yet. Add one to teach your agents something new.</p>}
        </div>
      </div>
    </Page>
  );
}
