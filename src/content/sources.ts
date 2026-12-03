import credits from './data/sources.json';
import { normalize } from './load';

export interface Credit {
  title: string;
  url?: string;
  note?: string;
}

export const CREDITS = normalize(credits) as readonly Credit[];
