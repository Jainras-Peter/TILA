import type { SampleSubject } from '../../shared/subjects';

export interface UpcomingTest {
  name: string;
  when: string;
  subject: SampleSubject;
  detail: string;
  origin: string;
}

export const upcomingTests: UpcomingTest[] = [
  { name: 'Forces', when: 'Tomorrow, 16:00', subject: 'Physics', detail: '20 questions, 30 minutes', origin: 'Made in the Physics notebook chat' },
  { name: 'Elimination reactions', when: 'Monday, 10:00', subject: 'Organic chemistry', detail: '15 questions, 20 minutes', origin: 'Made with Create test' },
];

export const suggestedTest: UpcomingTest = {
  name: 'Leaving groups and backside attack', when: 'Today', subject: 'Organic chemistry', detail: '15 questions, 20 minutes', origin: 'Made with Ask Tila',
};

export const testResults: {
  name: string; subject: SampleSubject; date: string; correct: number; total: number; weakTopic: string;
}[] = [
  { name: 'Kinematics', subject: 'Physics', date: '19 December', correct: 16, total: 20, weakTopic: 'Projectile motion' },
  { name: 'Substitution reactions', subject: 'Organic chemistry', date: '16 December', correct: 11, total: 20, weakTopic: 'Leaving groups' },
  { name: 'Neural network basics', subject: 'Machine learning', date: '12 December', correct: 18, total: 20, weakTopic: 'Backpropagation' },
  { name: 'Causes of the First World War', subject: 'Modern history', date: '8 December', correct: 14, total: 20, weakTopic: 'The alliance system' },
  { name: 'Vectors', subject: 'Physics', date: '2 December', correct: 13, total: 20, weakTopic: 'Resolving forces' },
];

export const testAnswers = {
  weakest: {
    question: 'Make a test on my weakest topics',
    answer: ['Your two weakest topics are both in Organic chemistry, so I built one test for them from Lecture 6 and your tutorial sheet.'],
  },
  others: [
    {
      question: 'Which result should I worry about?',
      answer: [
        'Substitution reactions, at 55%. Your other four results are between 65% and 90%.',
        'Physics is moving the right way. You went from 65% on Vectors to 80% on Kinematics.',
      ],
    },
    {
      question: 'What will tomorrow’s test cover?',
      answer: ['Newton’s laws, free-body diagrams and friction. It has 20 questions, 12 from Lecture 4 and 8 from Problem set 3.'],
    },
  ],
};

export const testTopics = [
  { name: 'Newton’s laws', source: 'Lecture 4' },
  { name: 'Free-body diagrams', source: 'Lecture 4, Problem set 3' },
  { name: 'Friction', source: 'Problem set 3' },
  { name: 'Projectile motion', source: 'Chapter 2 notes' },
  { name: 'Vectors', source: 'Chapter 2 notes' },
];

export interface Question {
  text: string;
  options: string[];
  /** Index of the right option. */
  answer: number;
}

export const forcesTest: { name: string; subject: SampleSubject; minutes: number; questions: Question[] } = {
  name: 'Forces mock test',
  subject: 'Physics',
  minutes: 30,
  questions: [
    { text: 'What is the net force on a book resting on a table?', options: ['Zero', 'Its weight', 'Twice its weight', 'The table’s weight'], answer: 0 },
    { text: 'Which unit is the same as a newton?', options: ['kg m/s', 'kg m/s²', 'kg m²/s²', 'kg/m s²'], answer: 1 },
    { text: 'A 2 kg box has a net force of 10 N on it. What is its acceleration?', options: ['0.2 m/s²', '20 m/s²', '5 m/s²', '12 m/s²'], answer: 2 },
    { text: 'A trolley is pushed with a steady force. Its mass is then doubled. What happens to its acceleration?', options: ['It doubles', 'It halves', 'It stays the same', 'It drops to a quarter'], answer: 1 },
    { text: 'A car moves in a straight line at a constant speed. What is the net force on it?', options: ['It points forwards', 'It points backwards', 'It equals the weight', 'Zero'], answer: 3 },
    { text: 'You push a wall with 50 N. How hard does the wall push you?', options: ['50 N', '25 N', '0 N', '100 N'], answer: 0 },
    { text: 'What is the weight of a 3 kg bag? Take g as 9.8 N/kg.', options: ['3 N', '12.8 N', '29.4 N', '0.31 N'], answer: 2 },
    { text: 'Which way does friction act on a box sliding to the right?', options: ['Right', 'Left', 'Up', 'Down'], answer: 1 },
    { text: 'What does a free-body diagram show?', options: ['Every force on one object', 'Every force between two objects', 'The path of an object', 'Only the net force'], answer: 0 },
    { text: 'Forces of 3 N and 4 N act at right angles. How big is the net force?', options: ['1 N', '7 N', '12 N', '5 N'], answer: 3 },
    { text: 'The normal force on a block on a flat floor is 40 N. The friction coefficient is 0.25. What is the sliding friction?', options: ['160 N', '10 N', '40.25 N', '4 N'], answer: 1 },
    { text: 'A lift speeds up as it rises. How does the floor’s push on you compare with your weight?', options: ['It is smaller', 'It is equal', 'It is larger', 'It is zero'], answer: 2 },
    { text: 'What stays the same when you take an object to the Moon?', options: ['Its mass', 'Its weight', 'Both', 'Neither'], answer: 0 },
    { text: 'A 5 kg block hangs still on a rope. What is the tension? Take g as 9.8 N/kg.', options: ['0 N', '5 N', '9.8 N', '49 N'], answer: 3 },
    { text: 'Two people pull a rope in opposite directions with 200 N each. What is the tension in it?', options: ['400 N', '200 N', '100 N', '0 N'], answer: 1 },
    { text: 'A block sits on a slope. Which part of its weight pulls it down the slope?', options: ['mg cos θ', 'mg tan θ', 'mg sin θ', 'mg'], answer: 2 },
    { text: 'Why does a passenger lurch forward when a bus brakes?', options: ['A force pushes them forward', 'Their body keeps its motion', 'Their weight drops', 'The seat pushes them'], answer: 1 },
    { text: 'What happens to a falling skydiver at terminal velocity?', options: ['Drag balances weight', 'Drag is zero', 'Weight is zero', 'They speed up steadily'], answer: 0 },
    { text: 'A 1000 kg car goes from 0 to 20 m/s in 10 s. What net force does it need?', options: ['200 N', '20 000 N', '500 N', '2000 N'], answer: 3 },
    { text: 'The Earth pulls an apple down with 1 N. What is the matching reaction force?', options: ['The ground pushes the apple', 'Air pushes the apple up', 'The apple pulls the Earth up with 1 N', 'There is none'], answer: 2 },
  ],
};

export interface MissedQuestion extends Question {
  number: number;
  topic: string;
  picked: number;
  explanation: string;
  source: string;
}

export const reviewedTest = {
  name: 'Substitution reactions',
  subject: 'Organic chemistry' as SampleSubject,
  detail: 'Organic chemistry, 16 December. You took 26 of 30 minutes.',
  topics: [
    { topic: 'Leaving groups', value: 1, max: 5 },
    { topic: 'Backside attack', value: 2, max: 5 },
    { topic: 'Reaction rates', value: 8, max: 10 },
  ],
  missed: [
    { number: 2, topic: 'Leaving groups', text: 'Which of these is the best leaving group?', options: ['Fluoride', 'Hydroxide', 'Iodide', 'Methoxide'], picked: 0, answer: 2, explanation: 'A good leaving group is stable once it has left. Iodide is large and spreads its charge out, so it is the weakest base of the four and leaves most easily.', source: 'Lecture 6, Substitution.pdf, page 9' },
    { number: 3, topic: 'Leaving groups', text: 'What makes a good leaving group?', options: ['It is a strong base', 'It is a weak base', 'It is very small', 'It has a positive charge'], picked: 0, answer: 1, explanation: 'A weak base is content to hold the extra electrons, so it leaves easily and stays away.', source: 'Lecture 6, Substitution.pdf, page 9' },
    { number: 5, topic: 'Leaving groups', text: 'Why do chemists add acid before replacing an alcohol’s OH group?', options: ['To make the carbon negative', 'To cool the reaction', 'To turn OH into water, which leaves easily', 'To remove the solvent'], picked: 1, answer: 2, explanation: 'Hydroxide is a poor leaving group. Once it picks up a proton it can leave as water, a much weaker base.', source: 'Lecture 6, Substitution.pdf, page 10' },
    { number: 8, topic: 'Leaving groups', text: 'Which of these reacts fastest in an SN2 reaction?', options: ['Iodomethane', 'Fluoromethane', 'Chloromethane', 'Bromomethane'], picked: 1, answer: 0, explanation: 'The carbon is the same in all four, so the leaving group decides. Iodide is the best leaving group here.', source: 'Lecture 6, Substitution.pdf, page 9' },
    { number: 9, topic: 'Backside attack', text: 'From which side does the nucleophile attack in an SN2 reaction?', options: ['The same side as the leaving group', 'Opposite the leaving group', 'Either side equally', 'From above only'], picked: 2, answer: 1, explanation: 'The new bond forms as the old one breaks, so the nucleophile comes in directly opposite the leaving group.', source: 'Lecture 6, Substitution.pdf, page 4' },
    { number: 11, topic: 'Backside attack', text: 'What happens to a chiral centre in an SN2 reaction?', options: ['It is inverted', 'It is unchanged', 'It becomes a mixture', 'It is destroyed'], picked: 1, answer: 0, explanation: 'Attack from the back flips the other three groups over, like an umbrella in the wind.', source: 'Lecture 6, Substitution.pdf, page 5' },
    { number: 12, topic: 'Backside attack', text: 'Why are tertiary carbons so slow in SN2 reactions?', options: ['They have no leaving group', 'They are too positive', 'They dissolve badly', 'Bulky groups block the attack'], picked: 1, answer: 3, explanation: 'Three groups crowd the back of the carbon, so the nucleophile cannot reach it.', source: 'Tutorial sheet 3.pdf, page 2' },
    { number: 16, topic: 'Reaction rates', text: 'You double the nucleophile’s concentration in an SN1 reaction. What happens to the rate?', options: ['It doubles', 'It halves', 'It stays the same', 'It goes up four times'], picked: 0, answer: 2, explanation: 'The slow step only involves the starting molecule losing its leaving group. The nucleophile joins later.', source: 'Lecture 6, Substitution.pdf, page 12' },
    { number: 19, topic: 'Reaction rates', text: 'You double both concentrations in an SN2 reaction. What happens to the rate?', options: ['It doubles', 'It goes up four times', 'It stays the same', 'It goes up eight times'], picked: 0, answer: 1, explanation: 'The rate depends on both concentrations, so doubling each one gives 2 × 2.', source: 'Lecture 6, Substitution.pdf, page 7' },
  ] satisfies MissedQuestion[],
};
