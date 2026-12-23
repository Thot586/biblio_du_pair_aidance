import { editorial } from './editorial';

export interface Credit {
  title: string;
  url?: string;
  note?: string;
}

export const CREDITS: readonly Credit[] = editorial.sources;
