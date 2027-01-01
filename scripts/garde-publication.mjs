// Chaque jour, garde dans publications/du.json le texte que l'atelier du DU a publié.
// Ce fichier est une copie de sécurité : le site ne le lit pas. Il reste à part d'editorial.json,
// qui se corrige à la main dans le dépôt : la tâche n'écrase donc jamais une correction.
// Aucune dépendance : la tâche qui a le droit d'écrire ne lance aucun code venu de npm.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const ADRESSE = 'https://espace.fenohasina.fr/du/publication.json';
const DELAI_MS = 15_000;
const TAILLE_MAX = 1024 * 1024;
// Les rubriques du format public (src/content/editorial.schema.json). Une autre est refusée.
const OBLIGATOIRES = ['schemaVersion', 'site', 'pages', 'sections', 'glossary'];
const RUBRIQUES = new Set(
  Object.keys(
    JSON.parse(
      readFileSync(new URL('../src/content/editorial.schema.json', import.meta.url), 'utf8'),
    ).properties,
  ),
);

export function miseEnForme(texte) {
  const contenu = JSON.parse(texte);
  if (contenu === null || typeof contenu !== 'object') throw new Error('Forme inattendue.');
  const inconnues = Object.keys(contenu).filter((cle) => !RUBRIQUES.has(cle));
  if (inconnues.length > 0) throw new Error(`Rubrique inconnue : ${inconnues.join(', ')}.`);
  const absentes = OBLIGATOIRES.filter((cle) => !(cle in contenu));
  if (absentes.length > 0) throw new Error(`Rubrique absente : ${absentes.join(', ')}.`);
  return `${JSON.stringify(contenu, null, 2)}\n`;
}

/** Rend vrai si le fichier a changé. */
export async function garde(destination, demander = fetch) {
  const reponse = await demander(ADRESSE, {
    credentials: 'omit',
    signal: AbortSignal.timeout(DELAI_MS),
  });
  if (!reponse.ok) throw new Error(`Le portail répond ${reponse.status}.`);
  const octets = Buffer.from(await reponse.arrayBuffer());
  if (octets.length > TAILLE_MAX) throw new Error('La publication dépasse 1 Mio.');
  const texte = miseEnForme(new TextDecoder('utf-8', { fatal: true }).decode(octets));
  if (existsSync(destination) && readFileSync(destination, 'utf8') === texte) return false;
  writeFileSync(destination, texte);
  return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const change = await garde(new URL('../publications/du.json', import.meta.url));
  console.log(change ? 'Nouveau texte gardé.' : 'Aucun changement.');
}
