import type { SampleSubject } from '../../shared/subjects';

export const weekLabels = ['26 Nov to 2 Dec', '3 to 9 Dec', '10 to 16 Dec', '17 to 23 Dec'];

export interface SubjectStats {
  subject: SampleSubject;
  /** Minutes studied in each of the four weeks. */
  weeklyMinutes: number[];
  /** Marks out of 100 for each mock test. */
  testMarks: number[];
  weakTopics: { topic: string; correct: number; total: number }[];
  next: { title: string; reason: string };
}

export const subjectStats: SubjectStats[] = [
  { subject: 'Physics', weeklyMinutes: [95, 120, 110, 130], testMarks: [65, 80], weakTopics: [{ topic: 'Projectile motion', correct: 2, total: 5 }], next: { title: 'Projectile motion', reason: 'Weakest topic in Kinematics' } },
  { subject: 'Machine learning', weeklyMinutes: [60, 45, 100, 90], testMarks: [90], weakTopics: [{ topic: 'Backpropagation', correct: 4, total: 6 }], next: { title: 'Backpropagation', reason: 'Weakest topic, still a strong mark' } },
  { subject: 'Modern history', weeklyMinutes: [70, 30, 55, 50], testMarks: [70], weakTopics: [{ topic: 'The alliance system', correct: 3, total: 6 }], next: { title: 'The alliance system', reason: 'Weakest topic in your last test' } },
  { subject: 'Organic chemistry', weeklyMinutes: [20, 40, 60, 75], testMarks: [55], weakTopics: [{ topic: 'Leaving groups', correct: 1, total: 5 }, { topic: 'Backside attack', correct: 2, total: 5 }], next: { title: 'Leaving groups', reason: 'Test on elimination is on Monday' } },
  { subject: 'Statistics', weeklyMinutes: [0, 0, 25, 0], testMarks: [], weakTopics: [], next: { title: 'Take a first test', reason: 'Then Tila can spot weak topics' } },
];
