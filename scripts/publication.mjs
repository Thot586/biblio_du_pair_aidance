// Avant la construction en ligne : le contenu du dépôt prend la publication du portail, contrôlée.
// Ainsi le contenu de secours reste proche de ce qu'Aude a publié. Aucun échec : le fichier du
// dépôt reste en place si la publication manque ou ne passe pas le contrôle.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { controlerContenu } from './check-content.mjs';

export const ADRESSE = 'https://espace.fenohasina.fr/du/publication.json';
const DELAI_MS = 15_000;
const TAILLE_MAX = 1024 * 1024;

export async function recupererPublication(destination, demander = fetch) {
  const reponse = await demander(ADRESSE, {
    credentials: 'omit',
    signal: AbortSignal.timeout(DELAI_MS),
  });
  if (!reponse.ok) throw new Error(`Le portail répond ${reponse.status}.`);
  const octets = Buffer.from(await reponse.arrayBuffer());
  if (octets.length > TAILLE_MAX) throw new Error('La publication dépasse 1 Mio.');
  const texte = new TextDecoder('utf-8', { fatal: true }).decode(octets);
  const erreurs = controlerContenu(JSON.parse(texte));
  if (erreurs.length > 0) throw new Error(erreurs.slice(0, 10).join(' | '));
  writeFileSync(destination, texte);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await recupererPublication(new URL('../src/content/editorial.json', import.meta.url));
    console.log('La publication du portail devient le contenu embarqué.');
  } catch (erreur) {
    // `::warning::` : GitHub montre la ligne en avertissement. Elle doit tenir sur une ligne.
    const raison = String(erreur.message).replace(/\s+/gu, ' ');
    console.log(`::warning::Le fichier du dépôt est gardé. Publication non reprise : ${raison}`);
  }
}
