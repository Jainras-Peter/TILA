import { useState } from 'react';
import { Plus } from 'lucide-react';
import { paths } from '../../../core/paths';
import { Page } from '../../../layout/page/Page';
import { ButtonLink } from '../../../shared/components/button/Button';
import { OptionButton } from '../../../shared/components/form/Choice';
import { PageHeader } from '../../../shared/components/page-header/PageHeader';
import { SubjectMark } from '../../../shared/components/subject-mark/SubjectMark';
import { sampleSubjects } from '../../../shared/subjects';
import { PathMap } from '../components/PathMap';
import { StageDetails } from '../components/StageDetails';
import { studyPaths, type StudyPath } from '../study-path-data';

const finishedCount = (path: StudyPath) => path.stages.filter((stage) => stage.state === 'done').length;

export function StudyPathPage() {
  const [path, setPath] = useState(studyPaths[0]);
  const [selected, setSelected] = useState(finishedCount(path));

  function open(next: StudyPath) {
    setPath(next);
    setSelected(finishedCount(next));
  }

  return (
    <Page className="space-y-6">
      <PageHeader title="Study path">
        <ButtonLink to={paths.newStudyPath}><Plus size={18} />New path</ButtonLink>
      </PageHeader>
      <div role="group" aria-label="Your paths" className="flex flex-wrap gap-2.5">
        {studyPaths.map((item) => (
          <OptionButton key={item.name} selected={item === path} onClick={() => open(item)}>
            <SubjectMark color={sampleSubjects[item.subject]} />
            {item.name}
            <span className="font-medium text-muted">{finishedCount(item)} of {item.stages.length}</span>
          </OptionButton>
        ))}
      </div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <PathMap path={path} selected={selected} onSelect={setSelected} />
        <StageDetails stage={path.stages[selected]} number={selected + 1} total={path.stages.length} />
      </div>
    </Page>
  );
}
