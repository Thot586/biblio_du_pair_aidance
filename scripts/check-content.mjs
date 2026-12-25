import { readFileSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import { TOOL_ROUTES } from '../src/content/addresses.ts';
import { linkTarget } from '../src/shared/lib/linkTarget.ts';
import { parseInline } from '../src/shared/ui/inlineText/parseInline.ts';
import defaults from '../src/content/editorial.defaults.json' with { type: 'json' };
import schema from '../src/content/editorial.schema.json' with { type: 'json' };

const validerLeSchema = new Ajv2020({ allErrors: true }).compile(schema);
const PAGES = ['/', '/outils', '/glossaire', '/recherche', '/aide', '/sources', '/a-propos'];
const ROUTES_RESERVEES = new Set([...PAGES.map((route) => route.slice(1)), 'apercu', 'video']);
const TEXTE_CACHE = /[\p{Cc}\p{Cf}]/u;
const TAILLE_MAX = 1024 * 1024;

function controleProfondeur(contenu) {
  const attente = [[contenu, 0]];
  while (attente.length > 0) {
    const [valeur, profondeur] = attente.pop();
    if (profondeur > 24) return false;
    if (valeur !== null && typeof valeur === 'object') {
      for (const enfant of Object.values(valeur)) attente.push([enfant, profondeur + 1]);
    }
  }
  return true;
}

function controlerUnicite(valeurs, chemin, erreurs) {
  const vues = new Set();
  for (const valeur of valeurs) {
    if (vues.has(valeur)) erreurs.push(`${chemin} : « ${valeur} » est en double.`);
    vues.add(valeur);
  }
  return vues;
}

function controlerStructure(contenu, erreurs) {
  const sections = contenu.sections;
  controlerUnicite(
    sections.map(({ id }) => id),
    '/sections/id',
    erreurs,
  );
  controlerUnicite(
    sections.map(({ slug }) => slug),
    '/sections/slug',
    erreurs,
  );
  const termes = controlerUnicite(
    contenu.glossary.map(({ id }) => id),
    '/glossary/id',
    erreurs,
  );
  const besoins = contenu.toolContent['choisir-outil'].needs;
  controlerUnicite(
    besoins.map(({ id }) => id),
    '/toolContent/choisir-outil/needs/id',
    erreurs,
  );
  for (const [index, besoin] of besoins.entries()) {
    if (linkTarget(besoin.lesson.to) !== 'internal')
      erreurs.push(
        `/toolContent/choisir-outil/needs/${index}/lesson/to : le lien doit rester dans le site.`,
      );
  }
  const groupes = contenu.toolGroups.flatMap(({ tools }) => tools);
  const outils = controlerUnicite(groupes, '/toolGroups/tools', erreurs);
  for (const outil of Object.keys(contenu.tools)) {
    if (!outils.has(outil)) erreurs.push(`/toolGroups : « ${outil} » ne figure dans aucun groupe.`);
  }
  const adresses = new Set([
    ...PAGES,
    ...Object.values(TOOL_ROUTES).map((slug) => `/outils/${slug}`),
  ]);
  for (const [index, { to }] of contenu.shortcuts.entries()) {
    if (linkTarget(to) !== 'internal')
      erreurs.push(`/shortcuts/${index}/to : le lien doit rester dans le site.`);
  }
  for (const section of sections) {
    const adresse = `/${section.slug}`;
    if (ROUTES_RESERVEES.has(section.slug))
      erreurs.push(`${adresse} : cette adresse est réservée.`);
    adresses.add(adresse);
    if (section.quiz.length > 0) adresses.add(`${adresse}/quiz`);
    controlerUnicite(
      section.lessons.map(({ slug }) => slug),
      `${adresse}/lessons/slug`,
      erreurs,
    );
    controlerUnicite(
      section.quiz.map(({ id }) => id),
      `${adresse}/quiz/id`,
      erreurs,
    );

    for (const { id, choices, multiple } of section.quiz) {
      const bonnes = choices.filter(({ correct }) => correct).length;
      if (bonnes === 0 || (!multiple && bonnes !== 1)) {
        erreurs.push(`${adresse}/quiz/${id} : vérifiez le nombre de bonnes réponses.`);
      }
    }

    for (const { slug } of section.lessons) {
      if (slug === 'quiz') erreurs.push(`${adresse}/quiz : cette adresse est réservée au quiz.`);
      adresses.add(`${adresse}/${slug}`);
    }
  }
  return { termes, adresses };
}

function controlerAdresse(url, chemin, adresses, erreurs) {
  const cible = linkTarget(url);
  if (!cible) erreurs.push(`${chemin} : le type de lien n’est pas admis.`);
  if (cible === 'internal') {
    const route = url.split(/[?#]/u, 1)[0];
    if (!adresses.has(route)) {
      erreurs.push(`${chemin} : l’adresse interne « ${route} » ne correspond à aucune page.`);
    }
  }
}

function controlerNoeudsInline(noeuds, chemin, registre, erreurs) {
  for (const noeud of noeuds) {
    if (noeud.type === 'link') controlerAdresse(noeud.url, chemin, registre.adresses, erreurs);
    if (noeud.type === 'term' && !registre.termes.has(noeud.id)) {
      erreurs.push(`${chemin} : le terme « ${noeud.id} » est absent du glossaire.`);
    }
    if (noeud.type === 'strong' || noeud.type === 'em') {
      controlerNoeudsInline(noeud.children, chemin, registre, erreurs);
    }
  }
}

function controlerTextes(valeur, chemin, registre, erreurs) {
  if (typeof valeur === 'string') {
    if (TEXTE_CACHE.test(valeur)) {
      erreurs.push(
        `${chemin} : le texte contient un caractère de contrôle ou de format invisible.`,
      );
    }
    controlerNoeudsInline(parseInline(valeur), chemin, registre, erreurs);
    return;
  }
  if (valeur === null || typeof valeur !== 'object') return;
  if (
    valeur.kind === 'table' &&
    valeur.rows.some((ligne) => ligne.length !== valeur.headers.length)
  ) {
    erreurs.push(
      `${chemin} : chaque ligne du tableau doit avoir autant de cellules que de titres.`,
    );
  }
  for (const [cle, enfant] of Object.entries(valeur)) {
    const adresse = `${chemin}/${cle}`;
    if ((cle === 'url' || cle === 'to') && typeof enfant === 'string') {
      controlerAdresse(enfant, adresse, registre.adresses, erreurs);
    } else {
      controlerTextes(enfant, adresse, registre, erreurs);
    }
  }
}

export function controlerContenu(contenu) {
  if (!controleProfondeur(contenu)) return ['Le contenu est imbriqué trop profondément.'];
  const complet =
    contenu !== null && typeof contenu === 'object' && !Array.isArray(contenu)
      ? { ...defaults, ...contenu }
      : contenu;
  if (!validerLeSchema(complet)) {
    return validerLeSchema.errors.map(({ instancePath, message, params }) => {
      const champ = params.missingProperty ?? params.additionalProperty ?? '';
      return `${instancePath || '/'}${champ ? ` (${champ})` : ''} : ${message}`;
    });
  }
  const erreurs = [];
  const registre = controlerStructure(complet, erreurs);
  controlerTextes(complet, '', registre, erreurs);
  return erreurs;
}

const FICHIER_PAR_DEFAUT = new URL('../src/content/editorial.json', import.meta.url);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const fichier = process.argv[2] ?? FICHIER_PAR_DEFAUT;
    if (statSync(fichier).size > TAILLE_MAX) throw new Error('Le contenu dépasse 1 Mio.');
    const texte = new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(fichier));
    const erreurs = controlerContenu(JSON.parse(texte));
    if (erreurs.length > 0) throw new Error(erreurs.slice(0, 30).join('\n'));
    console.log('Le contenu éditorial est valide.');
  } catch (erreur) {
    console.error(`Le contenu éditorial ne peut pas être publié.\n${erreur.message}`);
    process.exitCode = 1;
  }
}
