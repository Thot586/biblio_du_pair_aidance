import { equal, rejects } from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import contenu from '../src/content/editorial.json' with { type: 'json' };
import { recupererPublication } from './publication.mjs';

function fichierDuDepot() {
  const fichier = join(mkdtempSync(join(tmpdir(), 'publication-')), 'editorial.json');
  writeFileSync(fichier, 'fichier du dépôt');
  return fichier;
}

test('une publication valide remplace le fichier', async () => {
  const fichier = fichierDuDepot();
  const publie = JSON.stringify(contenu);
  await recupererPublication(fichier, async () => new Response(publie));
  equal(readFileSync(fichier, 'utf8'), publie);
});

test('absente, injoignable ou invalide : le fichier reste', async () => {
  const fichier = fichierDuDepot();
  const pannes = [
    async () => new Response('absent', { status: 404 }),
    async () => {
      throw new Error('injoignable');
    },
    async () => new Response('<html>'),
    async () => new Response('{"schemaVersion":1}'),
    async () => new Response(' '.repeat(1024 * 1024 + 1)),
  ];
  for (const demander of pannes) {
    await rejects(recupererPublication(fichier, demander));
    equal(readFileSync(fichier, 'utf8'), 'fichier du dépôt');
  }
});
