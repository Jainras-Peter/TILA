import { subjectColors, type SubjectColor } from '../../shared/subjects';

export interface NotebookPreferences {
  color: SubjectColor;
  tutorIds: string[];
}

const storageKey = (notebookId: string) => `tila:notebook:${notebookId}`;

/** A steady colour for notebooks that never had one picked. */
function defaultColor(notebookId: string) {
  const sum = [...notebookId].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return subjectColors[sum % subjectColors.length];
}

// shortcut: colour and tutors stay in this browser, move them to the notebook API when it stores them.
export function loadPreferences(notebookId: string): NotebookPreferences {
  const fallback = { color: defaultColor(notebookId), tutorIds: [] };
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey(notebookId)) ?? 'null');
    if (typeof saved !== 'object' || !saved) return fallback;
    const { color, tutorIds } = saved as Partial<NotebookPreferences>;
    return {
      color: color && subjectColors.includes(color) ? color : fallback.color,
      tutorIds: Array.isArray(tutorIds) ? tutorIds : [],
    };
  } catch {
    return fallback;
  }
}

export function savePreferences(notebookId: string, preferences: NotebookPreferences) {
  try {
    localStorage.setItem(storageKey(notebookId), JSON.stringify(preferences));
  } catch {
    // Storage can be blocked or full. The notebook works without it.
  }
}
