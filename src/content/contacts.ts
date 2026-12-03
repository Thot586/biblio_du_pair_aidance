import places from './data/contacts.json';
import { normalize } from './load';

export interface ContactPerson {
  name: string;
  email: string;
}

export interface ContactPlace {
  name: string;
  topics: string;
  details?: string;
  people: readonly ContactPerson[];
}

/** Coordonnées reprises des supports de formation du DU (octobre 2026). */
export const CONTACT_PLACES = normalize(places) as readonly ContactPlace[];
