import { editorial } from './editorial';

export interface Shortcut {
  label: string;
  to: string;
}

export const SHORTCUTS: readonly Shortcut[] = editorial.shortcuts;
