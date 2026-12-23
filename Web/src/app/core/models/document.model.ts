export interface NotebookDocument {
  id: string;
  name: string;
  sizeBytes: number;
  createdAt: string;
  status: 'UPLOADED' | 'PROCESSING' | 'READY' | 'FAILED';
  failureReason: string | null;
  unreadablePages: number[];
}
