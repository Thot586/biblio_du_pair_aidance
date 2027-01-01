import { equal, rejects, throws } from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import contenu from '../src/content/editorial.json' with { type: 'json' };
import { garde, miseEnForme } from './garde-publication.mjs';

const fichierNeuf = () => join(mkdtempSync(join(tmpdir(), 'garde-')), 'du.json');
const sert = (texte, options) => async () => new Response(texte, options);

test('la publication est gardée, un texte par ligne, et une 2e lecture ne change rien', async () => {
  const fichier = fichierNeuf();
  equal(await garde(fichier, sert(JSON.stringify(contenu))), true);
  equal(readFileSync(fichier, 'utf8'), `${JSON.stringify(contenu, null, 2)}\n`);
  equal(await garde(fichier, sert(JSON.stringify(contenu))), false);
});

test('une rubrique inconnue est refusée : rien d’imprévu n’entre dans ce dépôt public', () => {
  throws(() => miseEnForme(JSON.stringify({ ...contenu, comptes: [] })), /comptes/u);
});

test('absente, illisible, incomplète ou trop lourde : rien n’est écrit', async () => {
  const fichier = fichierNeuf();
  for (const demander of [
    sert('absent', { status: 404 }),
    sert('<html>'),
    sert('[]'),
    sert('{"schemaVersion":1}'),
    sert(' '.repeat(1024 * 1024 + 1)),
  ]) {
    await rejects(garde(fichier, demander));
    equal(existsSync(fichier), false);
  }
});
