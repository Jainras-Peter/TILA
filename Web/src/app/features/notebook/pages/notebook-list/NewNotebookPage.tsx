import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { paths } from '../../../../core/paths';
import { Page } from '../../../../layout/page/Page';
import { Avatar } from '../../../../shared/components/avatar/Avatar';
import { Button, ButtonLink } from '../../../../shared/components/button/Button';
import { ChoiceRow } from '../../../../shared/components/form/Choice';
import { TextField } from '../../../../shared/components/form/Field';
import { PageHeader } from '../../../../shared/components/page-header/PageHeader';
import { subjectBackground, subjectColors, type SubjectColor } from '../../../../shared/subjects';
import { cx } from '../../../../shared/utils/cx';
import { plural } from '../../../../shared/utils/format';
import { FilePicker, UploadList } from '../../../document/components/file-picker/FilePicker';
import { useDocumentUploads } from '../../../document/useDocumentUploads';
import { starterTutors } from '../../../tutor/tutor-data';
import { NotebookCover } from '../../components/NotebookCover';
import { createNotebook } from '../../notebook-api';
import { savePreferences } from '../../notebook-preferences';

export function NewNotebookPage() {
  const navigate = useNavigate();
  const uploads = useDocumentUploads();
  const [title, setTitle] = useState('');
  const [color, setColor] = useState<SubjectColor>('teal');
  const [tutorIds, setTutorIds] = useState([starterTutors[0].id]);
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  // Set once the notebook exists but some of its files were refused.
  const [createdId, setCreatedId] = useState('');

  function toggleTutor(id: string) {
    setTutorIds(tutorIds.includes(id) ? tutorIds.filter((item) => item !== id) : [...tutorIds, id]);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving || createdId || !title.trim()) return;
    setSaving(true);
    setError('');
    try {
      const notebook = await createNotebook(title.trim());
      savePreferences(notebook.id, { color, tutorIds });
      if (await uploads.upload(notebook.id, files)) {
        navigate(paths.notebook(notebook.id), { replace: true });
      } else {
        setCreatedId(notebook.id);
      }
    } catch {
      setError('Could not create the notebook. Try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page>
      <PageHeader title="Start a notebook" />
      <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-14">
        <form className="min-w-0 flex-1 space-y-8" onSubmit={submit}>
          <TextField
            label="Subject name"
            placeholder="For example, Physics"
            required
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />

          <fieldset>
            <legend className="field-label">Colour</legend>
            <div className="flex flex-wrap gap-2.5">
              {subjectColors.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-label={option}
                  aria-pressed={option === color}
                  onClick={() => setColor(option)}
                  className={cx(
                    'size-11 rounded-xl border-4 border-surface ring-2',
                    subjectBackground[option],
                    option === color ? 'ring-ink' : 'ring-transparent',
                  )}
                />
              ))}
            </div>
          </fieldset>

          <section aria-labelledby="study-files" className="space-y-3">
            <h2 id="study-files" className="text-label">Study files</h2>
            {uploads.items.length ? <UploadList items={uploads.items} /> : (
              <>
                <FilePicker onSelect={(added) => setFiles([...files, ...added])} />
                {files.length > 0 && (
                  <ul className="card px-4">
                    {files.map((file, index) => (
                      <li key={index} className="flex items-center justify-between gap-3 border-t py-1 text-label first:border-t-0">
                        <span className="min-w-0 break-all font-medium">{file.name}</span>
                        <Button
                          variant="quiet"
                          iconOnly
                          aria-label={`Remove ${file.name}`}
                          onClick={() => setFiles(files.filter((item) => item !== file))}
                        >
                          <X size={18} />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </section>

          <fieldset>
            <legend className="field-label">Who should help with this subject?</legend>
            <div className="space-y-2.5">
              {starterTutors.map((tutor) => (
                <ChoiceRow
                  key={tutor.id}
                  boxed
                  title={tutor.name}
                  description={tutor.summary}
                  leading={<Avatar name={tutor.name} />}
                  checked={tutorIds.includes(tutor.id)}
                  onChange={() => toggleTutor(tutor.id)}
                />
              ))}
            </div>
            <p className="mt-3 text-caption text-muted">
              Need something different? <Link to={paths.newAgent} className="link">Create your own agent</Link>
            </p>
          </fieldset>

          {error && <p role="alert" className="text-danger">{error}</p>}
          {createdId ? (
            <div role="alert" className="space-y-3">
              <p>Your notebook is ready, but some files could not be added. You can add them again inside it.</p>
              <ButtonLink to={paths.notebook(createdId)} replace>Open notebook</ButtonLink>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving || !title.trim()}>{saving ? 'Creating…' : 'Create notebook'}</Button>
              <ButtonLink to={paths.notebooks} variant="quiet">Cancel</ButtonLink>
            </div>
          )}
        </form>

        <aside aria-label="Preview" className="w-full max-w-[300px] space-y-2.5">
          <p className="text-label font-semibold">Preview</p>
          <div className="card rounded-xl">
            <NotebookCover
              title={title.trim() || 'Subject name'}
              detail={files.length ? plural(files.length, 'file') : 'No files yet'}
              color={color}
            />
          </div>
        </aside>
      </div>
    </Page>
  );
}
