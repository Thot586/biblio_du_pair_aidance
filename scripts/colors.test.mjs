// Les 4 couleurs de section se calculent sur tokens.css : un contraste ne se juge pas à l'œil.
import { ok } from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const tokens = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');

/** Les variables d'un bloc de tokens.css, par son sélecteur. */
function variables(selecteur) {
  const debut = tokens.indexOf(`\n${selecteur} {`);
  ok(debut >= 0, `bloc « ${selecteur} » introuvable`);
  const bloc = tokens.slice(debut, tokens.indexOf('\n}', debut));
  return Object.fromEntries(
    [...bloc.matchAll(/(--[\w-]+):\s*([^;]+);/gu)].map(([, nom, valeur]) => [nom, valeur]),
  );
}

function couleur(valeurs, nom) {
  const valeur = valeurs[nom];
  const renvoi = /^var\((--[\w-]+)\)$/u.exec(valeur)?.[1];
  if (renvoi) return couleur(valeurs, renvoi);
  ok(/^#(?:[0-9a-f]{3}){1,2}$/iu.test(valeur), `${nom} n’est pas une couleur : ${valeur}`);
  return valeur.length === 4 ? `#${[...valeur.slice(1)].map((c) => c + c).join('')}` : valeur;
}

function luminance(hexa) {
  const [r, v, b] = hexa
    .slice(1)
    .match(/../gu)
    .map((paire) => {
      const canal = parseInt(paire, 16) / 255;
      return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}

function contraste(un, deux) {
  const [clair, sombre] = [luminance(un), luminance(deux)].sort((a, b) => b - a);
  return (clair + 0.05) / (sombre + 0.05);
}

const CLAIR = variables(':root');
const THEMES = { clair: CLAIR, sombre: { ...CLAIR, ...variables(":root[data-theme='dark']") } };

test('chaque couleur de section se lit sur les 3 fonds, dans les 2 thèmes', () => {
  for (const [theme, valeurs] of Object.entries(THEMES)) {
    for (const nom of ['aubergine', 'sarcelle', 'rose', 'cerise']) {
      for (const fond of ['--color-bg', '--color-surface', '--color-surface-soft']) {
        // 4,5 : le numéro est du texte. Un filet, qui demande 3, passe alors aussi.
        const rapport = contraste(couleur(valeurs, `--section-${nom}`), couleur(valeurs, fond));
        ok(rapport >= 4.5, `${theme} : ${nom} sur ${fond} = ${rapport.toFixed(2)}`);
      }
    }
  }
});
