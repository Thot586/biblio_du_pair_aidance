import data from './data/site.json';
import type { ContactPerson } from './contacts';
import { normalize } from './load';

interface SiteInfo {
  title: string;
  subtitle: string;
  fullTitle: string;
  shortTitle: string;
  authors: readonly string[];
  lastChecked: string;
  contact: ContactPerson;
}

const site = normalize(data) as SiteInfo;

/** Titre affiché à l'accueil : il doit rester court. */
export const SITE_TITLE = site.title;

export const SITE_SUBTITLE = site.subtitle;

/** Intitulé complet, pour le pied de page et la page « À propos ». */
export const SITE_FULL_TITLE = site.fullTitle;

export const SITE_SHORT_TITLE = site.shortTitle;

export const AUTHORS = site.authors;

/** Date de la dernière vérification générale des liens et des outils. */
export const LAST_CHECKED = site.lastChecked;

/** À qui écrire pour signaler une erreur. */
export const AUTHOR_CONTACT = site.contact;
