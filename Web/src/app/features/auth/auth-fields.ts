import type { RegisterRequest } from '../../core/models/user.model';

export type AuthFieldName = keyof RegisterRequest;

interface AuthField {
  name: AuthFieldName;
  label: string;
  type: string;
  autoComplete: string;
  pattern: RegExp;
  error: string;
  hint?: string;
}

export const loginFields: AuthField[] = [
  {
    name: 'username', label: 'Username', type: 'text', autoComplete: 'username',
    pattern: /^.{3,}$/, error: 'Enter your username.',
  },
  {
    name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password',
    pattern: /^.{8,}$/, error: 'Enter your password. It has at least 8 characters.',
  },
];

export const registerFields: AuthField[] = [
  {
    name: 'name', label: 'Name', type: 'text', autoComplete: 'name',
    pattern: /\S/, error: 'Enter your name.',
  },
  {
    name: 'email', label: 'Email', type: 'email', autoComplete: 'email',
    pattern: /^\S+@\S+\.\S+$/, error: 'Enter a full email address, like name@example.com.',
  },
  {
    name: 'username', label: 'Username', type: 'text', autoComplete: 'username',
    pattern: /^[a-zA-Z0-9_]{3,}$/, error: 'Use 3 or more letters, numbers or underscores.',
    hint: 'You log in with this. Letters, numbers and underscores.',
  },
  {
    name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password',
    pattern: /^.{8,}$/, error: 'Use at least 8 characters.', hint: 'At least 8 characters.',
  },
];
