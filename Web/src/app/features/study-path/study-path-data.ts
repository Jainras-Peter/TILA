import { paths } from '../../core/paths';
import type { StageSummary } from '../../shared/components/stage/Stage';
import type { SampleSubject } from '../../shared/subjects';

export interface StageStep {
  title: string;
  detail: string;
  done?: boolean;
}

export interface PathStage extends StageSummary {
  description: string;
  steps: StageStep[];
  /** What to do next. Locked stages say how to open them instead. */
  action?: { label: string; to: string };
  lockedReason?: string;
}

export interface StudyPath {
  name: string;
  subject: SampleSubject;
  stages: PathStage[];
}

const goOver = { label: 'Go over it again', to: paths.notebooks };
const seeAnswers = { label: 'See your answers', to: paths.testResult };
const continueStage = { label: 'Continue stage', to: paths.notebooks };

export const studyPaths: StudyPath[] = [
  {
    name: 'Mechanics',
    subject: 'Physics',
    stages: [
      { name: 'Vectors', detail: 'Finished', state: 'done', description: 'Direction, size and how to split a force in two.', action: goOver, steps: [{ title: 'Read the notes', detail: 'Chapter 2, pages 1 to 4', done: true }, { title: 'Try 6 problems', detail: 'You got 5 right', done: true }] },
      { name: 'Kinematics', detail: 'Finished', state: 'done', description: 'Motion in a straight line and through the air.', action: goOver, steps: [{ title: 'Read the notes', detail: 'Chapter 2, pages 5 to 9', done: true }, { title: 'Ask about projectiles', detail: 'With Problem coach', done: true }, { title: 'Try 8 problems', detail: 'You got 6 right', done: true }] },
      { name: 'Kinematics test', detail: 'Passed, 80%', state: 'done', isTest: true, description: 'You needed 60% to pass and got 80%.', action: seeAnswers, steps: [{ title: '20 questions', detail: '16 right on 19 December', done: true }] },
      { name: 'Forces', detail: 'You are here', state: 'current', description: 'Newton’s laws and free-body diagrams. Finish this before your test tomorrow.', action: continueStage, steps: [{ title: 'Read Lecture 4', detail: 'Done on Monday', done: true }, { title: 'Draw 4 free-body diagrams', detail: 'With Problem coach' }, { title: 'Try Problem set 3', detail: '5 problems' }] },
      { name: 'Friction', detail: 'Locked', state: 'locked', description: 'When surfaces push back.', lockedReason: 'Finish Forces to open this stage.', steps: [{ title: 'Read Lecture 4', detail: 'Pages 13 to 18' }, { title: 'Try 5 problems', detail: 'From Problem set 3' }] },
      { name: 'Forces test', detail: 'Locked', state: 'locked', isTest: true, description: 'A mock test on stages 4 and 5. You need 60% to move on.', lockedReason: 'Finish Friction to open this test.', steps: [{ title: '20 questions, 30 minutes', detail: 'Planned for tomorrow at 16:00' }] },
      { name: 'Work and energy', detail: 'Locked', state: 'locked', description: 'Another way to solve the same problems.', lockedReason: 'Pass the Forces test to open this stage.', steps: [{ title: 'Add notes for this stage', detail: 'No file covers it yet' }] },
      { name: 'Momentum', detail: 'Locked', state: 'locked', description: 'Collisions, and what stays the same.', lockedReason: 'Finish Work and energy to open this stage.', steps: [{ title: 'Add notes for this stage', detail: 'No file covers it yet' }] },
      { name: 'Mechanics final', detail: 'Locked', state: 'locked', isTest: true, description: 'One mock test on the whole path.', lockedReason: 'Finish the 8 stages before it.', steps: [{ title: '30 questions, 45 minutes', detail: 'You need 70% to finish the path' }] },
    ],
  },
  {
    name: 'Substitution to elimination',
    subject: 'Organic chemistry',
    stages: [
      { name: 'Nucleophiles', detail: 'Finished', state: 'done', description: 'What attacks, and why.', action: goOver, steps: [{ title: 'Read Lecture 5', detail: 'Pages 1 to 8', done: true }] },
      { name: 'Backside attack', detail: 'Finished', state: 'done', description: 'How one step swaps one group for another.', action: goOver, steps: [{ title: 'Read Lecture 6', detail: 'Pages 1 to 6', done: true }, { title: 'Draw 3 mechanisms', detail: 'With Reaction drill partner', done: true }] },
      { name: 'Leaving groups', detail: 'You are here', state: 'current', description: 'Why some groups leave easily. This topic cost you the most marks in your last test.', action: continueStage, steps: [{ title: 'Read Lecture 6', detail: 'Pages 9 to 11', done: true }, { title: 'Rank 8 leaving groups', detail: 'With Reaction drill partner' }] },
      { name: 'Substitution test', detail: 'Locked', state: 'locked', isTest: true, description: 'A mock test on the first three stages. You need 60% to move on.', lockedReason: 'Finish Leaving groups to open this test.', steps: [{ title: '15 questions, 20 minutes', detail: 'No date yet' }] },
      { name: 'Elimination', detail: 'Locked', state: 'locked', description: 'When a base takes a proton instead.', lockedReason: 'Pass the Substitution test to open this stage.', steps: [{ title: 'Read Lecture 7', detail: 'Pages 1 to 10' }] },
      { name: 'Reactions final', detail: 'Locked', state: 'locked', isTest: true, description: 'One mock test on the whole path.', lockedReason: 'Finish the 5 stages before it.', steps: [{ title: '20 questions, 30 minutes', detail: 'You need 70% to finish the path' }] },
    ],
  },
];

export interface DraftStage {
  id: string;
  name: string;
  detail: string;
  isTest?: boolean;
}

export const suggestedStages: DraftStage[] = [
  { id: 'vectors', name: 'Vectors', detail: 'Chapter 2, pages 1 to 4, and 6 problems' },
  { id: 'kinematics', name: 'Kinematics', detail: 'Chapter 2, pages 5 to 9, and 8 problems' },
  { id: 'kinematics-test', name: 'Kinematics test', detail: 'Mock test, 20 questions, 30 minutes', isTest: true },
  { id: 'forces', name: 'Forces', detail: 'Lecture 4 and Problem set 3' },
  { id: 'friction', name: 'Friction', detail: 'Lecture 4, pages 13 to 18' },
  { id: 'forces-test', name: 'Forces test', detail: 'Mock test, 20 questions, 30 minutes', isTest: true },
];
