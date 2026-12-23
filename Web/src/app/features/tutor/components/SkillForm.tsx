import { useState, type FormEvent } from 'react';
import { Button } from '../../../shared/components/button/Button';
import { ChoiceRow } from '../../../shared/components/form/Choice';
import { SelectField, TextAreaField, TextField } from '../../../shared/components/form/Field';
import { SampleNote } from '../../../shared/components/sample-note/SampleNote';
import { sampleSubjectNames } from '../../../shared/subjects';
import { everySubject, tutors, type Skill, type SkillSubject } from '../tutor-data';

export function SkillForm({ skill, onSave, onDelete }: {
  skill: Skill;
  onSave: (skill: Skill) => void;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState(skill);
  const change = (values: Partial<Skill>) => setDraft({ ...draft, ...values });

  function submit(event: FormEvent) {
    event.preventDefault();
    onSave({ ...draft, name: draft.name.trim() });
  }

  function toggleTutor(id: string) {
    change({
      tutorIds: draft.tutorIds.includes(id)
        ? draft.tutorIds.filter((item) => item !== id)
        : [...draft.tutorIds, id],
    });
  }

  return (
    <form className="card space-y-5 p-5 md:p-8" onSubmit={submit}>
      <h2 className="break-words text-subtitle">{draft.name.trim() || 'New skill'}</h2>
      <div className="grid gap-[18px] sm:grid-cols-2">
        <TextField
          label="Name on the button"
          required
          maxLength={60}
          value={draft.name}
          onChange={(event) => change({ name: event.target.value })}
        />
        <SelectField
          label="Subject"
          options={[...sampleSubjectNames, everySubject]}
          value={draft.subject}
          onChange={(event) => change({ subject: event.target.value as SkillSubject })}
        />
      </div>
      <TextField
        label="When should an agent use it?"
        value={draft.when}
        onChange={(event) => change({ when: event.target.value })}
      />
      <TextAreaField
        label="What should it do?"
        rows={6}
        value={draft.instructions}
        onChange={(event) => change({ instructions: event.target.value })}
      />
      <fieldset>
        <legend className="field-label">Agents with this skill</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {tutors.map((tutor) => (
            <ChoiceRow
              key={tutor.id}
              boxed
              title={tutor.name}
              checked={draft.tutorIds.includes(tutor.id)}
              onChange={() => toggleTutor(tutor.id)}
            />
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-2.5 border-t pt-5">
        <Button type="submit" disabled={!draft.name.trim()}>Save skill</Button>
        <Button variant="danger" onClick={onDelete}>Delete skill</Button>
      </div>
      <SampleNote />
    </form>
  );
}
