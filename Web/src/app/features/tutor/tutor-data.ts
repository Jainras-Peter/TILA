import type { SampleSubject } from '../../shared/subjects';

export const everySubject = 'Every subject';
export type SkillSubject = SampleSubject | typeof everySubject;

export interface Tutor {
  id: string;
  name: string;
  summary: string;
  /** What it does, in a few words, for menus. */
  tagline: string;
  /** Agents made by the student belong to one subject. */
  subject?: SampleSubject;
  instructions: string;
}

export interface Skill {
  id: string;
  name: string;
  subject: SkillSubject;
  when: string;
  instructions: string;
  tutorIds: string[];
}

export const tutors: Tutor[] = [
  {
    id: 'problem-coach',
    name: 'Problem coach',
    tagline: 'Hints first, one step at a time',
    summary: 'Gives a hint before the answer and works one step at a time.',
    instructions: 'Ask what I have tried. Give one hint before you show a step.',
  },
  {
    id: 'quiz-master',
    name: 'Quiz master',
    tagline: 'Builds tests and marks answers',
    summary: 'Builds mock tests from your files and marks your answers.',
    instructions: 'Ask one question at a time and mark each answer from my files.',
  },
  {
    id: 'explainer',
    name: 'Explainer',
    tagline: 'Breaks a concept down from your notes',
    summary: 'Breaks a concept down and shows where your notes say it.',
    instructions: 'Explain in plain words first, then point to the page in my notes.',
  },
  {
    id: 'reaction-drill-partner',
    name: 'Reaction drill partner',
    tagline: 'Quick drills on mechanisms',
    summary: 'Runs quick drills on mechanisms until you can draw them from memory.',
    subject: 'Organic chemistry',
    instructions: 'Ask short questions about one mechanism at a time. Wait for my answer. If I am wrong, tell me which step went wrong and ask again. Only show the full mechanism after two tries.',
  },
  {
    id: 'essay-reader',
    name: 'Essay reader',
    tagline: 'Checks a draft against its sources',
    summary: 'Reads your draft against the sources and points out claims with no evidence.',
    subject: 'Modern history',
    instructions: 'Read my draft one paragraph at a time. For each claim, ask for the source before you suggest one.',
  },
];

export const starterTutors = tutors.filter((tutor) => !tutor.subject);

export const skills: Skill[] = [
  { id: 'units', subject: 'Physics', name: 'Check my units', when: 'I paste a calculation', instructions: 'Follow the units through every line. Stop at the first line where they do not match and ask me what went wrong. Only correct it if I ask.', tutorIds: ['problem-coach'] },
  { id: 'mechanism', subject: 'Organic chemistry', name: 'Mechanism drill', when: 'I am revising a reaction', instructions: 'Ask rapid questions about the arrows, the point of attack and the leaving group. One question at a time.', tutorIds: ['quiz-master', 'reaction-drill-partner'] },
  { id: 'exam-format', subject: 'Modern history', name: 'Exam answer format', when: 'I ask for an exam answer or mention marks', instructions: 'Make one point for every two marks, each with evidence from my notes. End with a short conclusion.', tutorIds: ['essay-reader'] },
  { id: 'evidence', subject: 'Modern history', name: 'Check my evidence', when: 'I paste a draft or an argument', instructions: 'List each claim I make. Say which file and page supports it, or say that nothing does.', tutorIds: ['essay-reader'] },
  { id: 'timeline', subject: 'Modern history', name: 'Build a timeline', when: 'I ask what happened when', instructions: 'Put the events in order with dates and one line on why each one mattered.', tutorIds: ['explainer'] },
  { id: 'loss-curve', subject: 'Machine learning', name: 'Read a loss curve', when: 'I share a training plot', instructions: 'Say what the training and validation curves show, then ask me what I would change.', tutorIds: [] },
  { id: 'hint', subject: everySubject, name: 'Give me a hint', when: 'I am stuck on a problem', instructions: 'Point to the next idea I need without solving it. Offer a second hint if I ask.', tutorIds: ['problem-coach'] },
  { id: 'steps', subject: everySubject, name: 'Step by step', when: 'I ask how something is solved', instructions: 'Work through the solution one step at a time and check that I follow before moving on.', tutorIds: ['problem-coach'] },
  { id: 'mock-test', subject: everySubject, name: 'Build a mock test', when: 'I ask for a test', instructions: 'Pick questions from the files I ticked, cover each topic, and add the test to my Mock tests page.', tutorIds: ['quiz-master'] },
  { id: 'quiz', subject: everySubject, name: 'Quiz me', when: 'I ask to be tested', instructions: 'Ask one question at a time from my files. Mark my answer and show the page it came from.', tutorIds: ['quiz-master', 'reaction-drill-partner'] },
  { id: 'simply', subject: everySubject, name: 'Explain simply', when: 'I do not understand an idea', instructions: 'Explain it in plain words with one everyday example, then connect it back to my notes.', tutorIds: ['explainer'] },
];

export function skillsFor(tutorId: string) {
  return skills.filter((skill) => skill.tutorIds.includes(tutorId));
}

export const tryOutExamples: Partial<Record<SampleSubject, { question: string; answer: string; source?: string }>> = {
  Physics: { question: 'Is 12 N enough to move this box?', answer: 'Before we calculate, what else is pushing back on the box? List every force, with its unit.', source: 'Lecture 4, Forces.pdf, page 7' },
  'Machine learning': { question: 'Why does my model overfit?', answer: 'Look at your two curves first. At which epoch does the validation loss stop falling?', source: 'Week 5, Regularisation.pdf, page 11' },
  'Modern history': { question: 'Did alliances cause the war?', answer: 'Give me your claim in one sentence. Then name the source you would put behind it.', source: 'Lecture 7 scan.pdf, page 1' },
  'Organic chemistry': { question: 'Drill me on SN2 reactions', answer: 'Close your notes. Bromoethane meets a hydroxide ion. Which carbon does it attack, and from which side?', source: 'Lecture 6, Substitution.pdf, page 4' },
};
