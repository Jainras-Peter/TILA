import { subjectBackground, type SubjectColor } from '../../subjects';
import { cx } from '../../utils/cx';

export function SubjectMark({ color }: { color: SubjectColor }) {
  return <span aria-hidden="true" className={cx('inline-block size-2.5 shrink-0 rounded-[3px]', subjectBackground[color])} />;
}
