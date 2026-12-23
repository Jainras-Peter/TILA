import { Link } from 'react-router-dom';
import { paths } from '../../../core/paths';
import { SubjectMark } from '../../../shared/components/subject-mark/SubjectMark';
import { sampleSubjects } from '../../../shared/subjects';
import { testResults } from '../mock-test-data';

const headings = ['Test', 'Subject', 'Date', 'Score', 'Most marks lost on', 'Answers'];
const cell = 'border-t px-3 py-3 first:pl-6 last:pr-6';

export function ResultsTable() {
  return (
    <div className="card overflow-x-auto pt-[18px]">
      <table className="w-full min-w-[820px] text-left">
        <thead>
          <tr>
            {headings.map((heading) => (
              <th key={heading} scope="col" className="px-3 pb-3 text-caption font-semibold text-muted first:pl-6 last:pr-6">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {testResults.map((result) => (
            <tr key={result.name}>
              <th scope="row" className={`${cell} font-semibold`}>{result.name}</th>
              <td className={cell}>
                <span className="flex items-center gap-2.5"><SubjectMark color={sampleSubjects[result.subject]} />{result.subject}</span>
              </td>
              <td className={`${cell} whitespace-nowrap`}>{result.date}</td>
              <td className={`${cell} whitespace-nowrap`}>
                <strong className="mr-3 text-heading">{Math.round((result.correct / result.total) * 100)}%</strong>
                <span className="text-label text-muted">{result.correct} of {result.total}</span>
              </td>
              <td className={cell}>{result.weakTopic}</td>
              <td className={cell}>
                <Link to={paths.testResult} aria-label={`Review ${result.name}`} className="text-action">Review</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
