import { paths } from '../../core/paths';
import type { SampleAnswer } from '../../shared/components/ask-panel/AskPanel';
import type { Bar } from '../../shared/components/bar-chart/BarChart';
import type { SampleSubject } from '../../shared/subjects';

export const dailyGoalMinutes = 60;

export const studyDays: Bar[] = [
  { label: 'Thu', value: 0, valueLabel: '0 min' },
  { label: 'Fri', value: 50, valueLabel: '50 min' },
  { label: 'Sat', value: 80, valueLabel: '80 min' },
  { label: 'Sun', value: 35, valueLabel: '35 min' },
  { label: 'Mon', value: 65, valueLabel: '65 min' },
  { label: 'Tue', value: 75, valueLabel: '75 min' },
  { label: 'Today', value: 40, valueLabel: '40 min', current: true },
];

export const pendingTasks = [
  { id: 'forces', title: 'Finish the Forces stage', detail: 'Mechanics path. Two steps left.', action: 'Open', to: paths.studyPath },
  { id: 'leaving-groups', title: 'Go over leaving groups', detail: 'You got 1 of 5 in your last chemistry test.', action: 'Review', to: paths.testResult },
  { id: 'write-up', title: 'Replace Lab write-up.pdf', detail: 'It has a password, so Tila can’t read it.', action: 'See notebooks', to: paths.notebooks },
  { id: 'statistics', title: 'Pick a tutor for Statistics', detail: 'This notebook has none yet.', action: 'Choose', to: paths.tutor },
];

export const comingUp: { when: string; title: string; detail: string; subject: SampleSubject }[] = [
  { when: 'Tomorrow, 16:00', title: 'Forces mock test', detail: '20 questions, 30 minutes', subject: 'Physics' },
  { when: 'Monday, 10:00', title: 'Elimination reactions', detail: '15 questions, 20 minutes', subject: 'Organic chemistry' },
];

export const currentPath = { name: 'Mechanics path', detail: 'Stage 4 of 9. Two steps left in Forces.', finished: 3, total: 9 };

export const dashboardAnswers: SampleAnswer[] = [
  {
    question: 'How am I doing this week?',
    answer: [
      'You studied for 5 h 45 min over the last 7 days, most of it Physics. You passed your 60 minute goal on three of those days.',
      'Organic chemistry needs you most. You scored 55% on Substitution reactions, and leaving groups cost you four of the nine marks you lost.',
    ],
  },
  {
    question: 'What should I study next?',
    answer: [
      'Finish the Forces stage of your Mechanics path. It has two steps left and your Forces test is tomorrow at 16:00.',
      'After that, spend 20 minutes on leaving groups with Reaction drill partner.',
    ],
  },
  {
    question: 'Am I ready for tomorrow’s test?',
    answer: [
      'Nearly. You have finished the reading on Forces but not the problem set. Kinematics went well at 80%, though projectile motion was weak.',
      'Try three problems from Problem set 3 tonight.',
    ],
  },
];
