import { editorial } from './editorial';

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

export const CONTACT_PLACES: readonly ContactPlace[] = editorial.contacts.places;
export const AUTHOR_CONTACT: ContactPerson = editorial.contacts.author;
