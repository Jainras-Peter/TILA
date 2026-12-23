import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { paths } from '../../../core/paths';
import { Page } from '../../../layout/page/Page';
import { Avatar } from '../../../shared/components/avatar/Avatar';
import { ButtonLink } from '../../../shared/components/button/Button';
import { ChoiceRow } from '../../../shared/components/form/Choice';
import { TextAreaField, TextField } from '../../../shared/components/form/Field';
import { SampleNote } from '../../../shared/components/sample-note/SampleNote';
import { SubjectMark } from '../../../shared/components/subject-mark/SubjectMark';
import { sampleSubjectNames, sampleSubjects, type SampleSubject } from '../../../shared/subjects';
import { TryAgent } from '../components/TryAgent';
import { TutorHeader } from '../components/TutorHeader';
import { everySubject, skills, skillsFor, tutors, type Tutor } from '../tutor-data';

function AgentEditor({ agent }: { agent?: Tutor }) {
  const [name, setName] = useState(agent?.name ?? '');
  const [subject, setSubject] = useState<SampleSubject>(agent?.subject ?? 'Physics');
  const [instructions, setInstructions] = useState(agent?.instructions ?? '');
  const [skillIds, setSkillIds] = useState(agent ? skillsFor(agent.id).map((skill) => skill.id) : []);
  const available = [
    ...skills.filter((skill) => skill.subject === subject),
    ...skills.filter((skill) => skill.subject === everySubject),
  ];
  const chosen = available.filter((skill) => skillIds.includes(skill.id));

  function toggleSkill(id: string) {
    setSkillIds(skillIds.includes(id) ? skillIds.filter((item) => item !== id) : [...skillIds, id]);
  }

  return (
    <Page>
      <TutorHeader tab="Agents" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={name} size="xl" />
          <h2 className="min-w-0 break-words text-subtitle">{name.trim() || 'New agent'}</h2>
        </div>
        <div className="flex gap-2.5">
          <ButtonLink to={paths.tutor} variant="quiet">Cancel</ButtonLink>
          <ButtonLink to={paths.tutor}>Save agent</ButtonLink>
        </div>
      </div>
      <SampleNote />

      <div className="flex flex-col gap-12 lg:flex-row lg:items-start">
        <form className="min-w-0 flex-1 space-y-8" onSubmit={(event) => event.preventDefault()}>
          <fieldset>
            <legend className="text-heading font-semibold">Subject</legend>
            <p className="mb-3.5 mt-1 text-caption text-muted">
              It lives in this notebook and reads only the files inside it.
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {sampleSubjectNames.map((option) => (
                <ChoiceRow
                  key={option}
                  type="radio"
                  name="subject"
                  boxed
                  title={option}
                  leading={<SubjectMark color={sampleSubjects[option]} />}
                  checked={option === subject}
                  onChange={() => setSubject(option)}
                />
              ))}
            </div>
          </fieldset>

          <section aria-labelledby="agent-skills" className="space-y-3.5 border-t pt-7">
            <div className="space-y-1">
              <h3 id="agent-skills" className="text-heading">Skills</h3>
              <p className="text-caption text-muted">
                Skills written for {subject} come first, then the ones that work anywhere.
              </p>
            </div>
            <div className="card">
              {available.map((skill) => (
                <ChoiceRow
                  key={skill.id}
                  title={skill.name}
                  description={`Used when ${skill.when.replace(/^I /, 'you ')}`}
                  trailing={skill.subject !== everySubject && <span className="text-caption font-semibold">{skill.subject}</span>}
                  checked={skillIds.includes(skill.id)}
                  onChange={() => toggleSkill(skill.id)}
                />
              ))}
            </div>
            <ButtonLink to={paths.skills} variant="secondary"><Plus size={18} />Write a skill for {subject}</ButtonLink>
          </section>

          <section aria-labelledby="agent-style" className="space-y-3.5 border-t pt-7">
            <div className="space-y-1">
              <h3 id="agent-style" className="text-heading">Teaching style</h3>
              <p className="text-caption text-muted">Write it the way you would brief a tutor.</p>
            </div>
            <TextField label="Name" maxLength={60} value={name} onChange={(event) => setName(event.target.value)} />
            <TextAreaField
              label="How should it teach you?"
              rows={4}
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
            />
          </section>
        </form>
        <TryAgent key={subject} subject={subject} skillNames={chosen.map((skill) => skill.name)} />
      </div>
    </Page>
  );
}

export function AgentEditorPage() {
  const { agentId } = useParams();
  return <AgentEditor key={agentId} agent={tutors.find((tutor) => tutor.id === agentId)} />;
}
