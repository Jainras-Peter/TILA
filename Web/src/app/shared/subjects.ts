export const subjectColors = ['teal', 'violet', 'orange', 'pink', 'gold'] as const;
export type SubjectColor = (typeof subjectColors)[number];

export const subjectBackground: Record<SubjectColor, string> = {
  teal: 'bg-subject-teal',
  violet: 'bg-subject-violet',
  orange: 'bg-subject-orange',
  pink: 'bg-subject-pink',
  gold: 'bg-subject-gold',
};

/** Sample subjects for the pages that have no backend yet. */
export const sampleSubjects = {
  Physics: 'teal',
  'Machine learning': 'violet',
  'Modern history': 'orange',
  'Organic chemistry': 'pink',
  Statistics: 'gold',
} as const satisfies Record<string, SubjectColor>;

export type SampleSubject = keyof typeof sampleSubjects;
export const sampleSubjectNames = Object.keys(sampleSubjects) as SampleSubject[];
