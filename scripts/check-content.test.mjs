import { deepEqual, match, ok } from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import defaults from '../src/content/editorial.defaults.json' with { type: 'json' };
import contenu from '../src/content/editorial.json' with { type: 'json' };
import { controlerContenu } from './check-content.mjs';

test('le contenu migré et une nouvelle section passent le même contrôle', () => {
  deepEqual(controlerContenu(contenu), []);
  const copie = structuredClone(contenu);
  const section = structuredClone(copie.sections[0]);
  section.id = 'une-section-en-plus';
  section.slug = 'une-section-en-plus';
  copie.sections.push(section);
  deepEqual(controlerContenu(copie), []);
});

test('refuse une forme inconnue, un changement de scénario et des adresses ambiguës', () => {
  const copie = structuredClone(contenu);
  copie.sections[0].lessons[0].blocks.push({ kind: 'inconnu' });
  match(controlerContenu(copie).join('\n'), /sections\/0\/lessons\/0\/blocks/);

  const autre = structuredClone(contenu);
  autre.scenes.imrad.steps.pop();
  match(controlerContenu(autre).join('\n'), /scenes\/imrad\/steps/);

  const doublon = structuredClone(contenu);
  doublon.sections[0].slug = 'outils';
  doublon.sections[0].lessons[0].slug = 'quiz';
  doublon.sections[1].slug = 'outils';
  const erreurs = controlerContenu(doublon);
  ok(erreurs.some((erreur) => erreur.includes('en double')));
  ok(erreurs.some((erreur) => erreur.includes('réservée au quiz')));
});

test('refuse les liens hors périmètre et laisse les caractères visibles ordinaires', () => {
  const copie = structuredClone(contenu);
  copie.shortcuts[0].to = 'https://exemple.invalid/';
  copie.pages.about.sources = '[Un outil absent](/outils/absent)';
  copie.pages.about.crossref = '[Fichier local](file:///exemple)';
  copie.pages.home.title = 'Titre\u2060caché';
  const erreurs = controlerContenu(copie).join('\n');
  match(erreurs, /shortcuts\/0\/to : le lien doit rester/);
  match(erreurs, /pages\/about\/sources : l’adresse interne/);
  match(erreurs, /pages\/about\/crossref : le type de lien/);
  match(erreurs, /pages\/home\/title : le texte contient/);
});

test('une adresse de quiz n’est une page que si le quiz existe', () => {
  const copie = structuredClone(contenu);
  const [section] = copie.sections;
  copie.shortcuts[0].to = `/${section.slug}/quiz`;
  deepEqual(controlerContenu(copie), []);
  section.quiz = [];
  match(controlerContenu(copie).join('\n'), /shortcuts\/0\/to : l’adresse interne/);
});

test('accepte les rubriques éditoriales et contrôle les nouveaux renvois', () => {
  const exportDu = { ...structuredClone(contenu), ...structuredClone(defaults) };
  exportDu.toolContent['atelier-question'].fields.what.example = 'Exemple éditorial';
  exportDu.pageBlocks.about.push({
    kind: 'paragraph',
    text: 'Documentation : [voir les sources](/sources).',
  });
  deepEqual(controlerContenu(exportDu), []);
  exportDu.toolContent['choisir-outil'].needs[0].lesson.to = '/inconnue';
  match(controlerContenu(exportDu).join('\n'), /toolContent\/choisir-outil\/needs\/0\/lesson\/to/);
});

test('le cours de secours laisse les compléments au fichier partagé avec le portail', () => {
  deepEqual(
    Object.keys(defaults).filter((cle) => Object.hasOwn(contenu, cle)),
    [],
  );
  const outils = defaults.toolContent;
  deepEqual(outils['declaration-ia'].toolExample, 'Vibe, ChatGPT, Perplexity…');
  const lexique = outils['constructeur-equation'].lexicon;
  for (const [mot, traduction] of [
    ['addictologie', 'substance use disorder'],
    ['tdah', 'attention deficit hyperactivity disorder'],
    ['équipe', 'care team'],
  ]) {
    deepEqual(
      lexique.filter(({ french }) => french === mot),
      [{ french: mot, english: traduction }],
    );
  }
});

test('les deux fichiers partagés sont identiques dans le portail', (t) => {
  const portail = process.env.DU_PORTAIL;
  if (!portail) return t.skip('Indiquez le dossier du portail dans DU_PORTAIL.');
  for (const [source, copie] of [
    ['editorial.defaults.json', 'contenu-par-defaut.json'],
    ['editorial.schema.json', 'schema.json'],
  ]) {
    const original = readFileSync(new URL('../src/content/' + source, import.meta.url));
    const miroir = readFileSync(join(portail, 'du', copie));
    ok(original.equals(miroir), source + ' diffère de du/' + copie);
  }
});
