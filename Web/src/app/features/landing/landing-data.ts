import type { StageSummary } from '../../shared/components/stage/Stage';
import type { SampleSubject } from '../../shared/subjects';

export const previewFiles = [
  { name: 'Lecture 4, Forces.pdf', detail: '18 pages' },
  { name: 'Chapter 2 notes.pdf', detail: '9 pages' },
  { name: 'Problem set 3.jpg', detail: 'Read from a photo' },
];

export const pathStages: StageSummary[] = [
  { name: 'Vectors', detail: 'Finished', state: 'done' },
  { name: 'Kinematics', detail: 'Finished', state: 'done' },
  { name: 'Kinematics test', detail: 'Passed, 80%', state: 'done', isTest: true },
  { name: 'Forces', detail: 'You are here', state: 'current' },
  { name: 'Friction', detail: 'Locked', state: 'locked' },
];

export const weakTopics = [
  { topic: 'Leaving groups', value: 1, max: 5 },
  { topic: 'Backside attack', value: 2, max: 5 },
  { topic: 'Projectile motion', value: 2, max: 5 },
];

export interface TutorExample {
  subject: SampleSubject;
  tutor: string;
  skills: string[];
  question: string;
  answer: string;
  source: string;
}

export const tutorExamples: TutorExample[] = [
  {
    subject: 'Physics',
    tutor: 'Problem coach',
    skills: ['Give me a hint', 'Step by step', 'Check my units'],
    question: 'Is 12 N enough to move this box?',
    answer: 'Before we calculate, what else is pushing back on the box? List every force, with its unit.',
    source: 'Lecture 4, Forces.pdf, page 7',
  },
  {
    subject: 'Organic chemistry',
    tutor: 'Reaction drill partner',
    skills: ['Quiz me', 'Mechanism drill'],
    question: 'Drill me on SN2 reactions',
    answer: 'Close your notes. Bromoethane meets a hydroxide ion. Which carbon does it attack, and from which side?',
    source: 'Lecture 6, Substitution.pdf, page 4',
  },
  {
    subject: 'Modern history',
    tutor: 'Essay reader',
    skills: ['Check my evidence', 'Exam answer format'],
    question: 'Did alliances cause the war?',
    answer: 'Give me your claim in one sentence. Then name the source you would put behind it.',
    source: 'Lecture 7 scan.pdf, page 1',
  },
  {
    subject: 'Machine learning',
    tutor: 'Model debugger',
    skills: ['Read a loss curve', 'Explain simply'],
    question: 'Why does my model overfit?',
    answer: 'Look at your two curves first. At which epoch does the validation loss stop falling?',
    source: 'Week 5, Regularisation.pdf, page 11',
  },
];
