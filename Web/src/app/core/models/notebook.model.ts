import type { NotebookDocument } from './document.model';

export interface NotebookSummary {
  id: string;
  title: string;
  createdAt: string;
  documentCount: number;
}

export interface NotebookDetail extends NotebookSummary {
  documents: NotebookDocument[];
}
