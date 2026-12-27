// Les 4 couleurs de section se calculent sur les jetons du socle et du site : un contraste ne se juge pas à l'œil.
import { ok } from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const lis = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');
const socle = lis('../vendor/socle/jetons.css');
const soir = lis('../vendor/socle/luxe-nuit.css');
const partenaire = lis('../vendor/couleurs.css');
const tokens = lis('../src/styles/tokens.css');

/** Les variables de tous les blocs d'une feuille qui portent ce sélecteur, à la marge ou dans un @media. */
function variables(feuille, selecteur) {
  const blocs = [];
  for (let debut = feuille.indexOf(`${selecteur} {`); debut >= 0;) {
    const fin = feuille.indexOf('}', debut);
    blocs.push(feuille.slice(debut, fin));
    debut = feuille.indexOf(`${selecteur} {`, fin);
  }
  ok(blocs.length > 0, `bloc « ${selecteur} » introuvable`);
  return Object.fromEntries(
    blocs.flatMap((bloc) =>
      [...bloc.matchAll(/(--[\w-]+):\s*([^;]+);/gu)].map(([, nom, valeur]) => [nom, valeur]),
    ),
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

// Dans l'ordre de src/main.tsx : le socle, les couleurs du Vinatier, le site. À nom égal, le dernier passe devant.
const CLAIR = {
  ...variables(socle, ':root'),
  ...variables(partenaire, ':root'),
  ...variables(tokens, ':root'),
};
const SOMBRE = {
  ...CLAIR,
  ...variables(soir, ':root[data-theme="dark"]'),
  ...variables(partenaire, ':root[data-theme="dark"]'),
  ...variables(tokens, ":root[data-theme='dark']"),
};
const THEMES = { clair: CLAIR, sombre: SOMBRE };

for (const valeurs of Object.values(THEMES)) {
  const [haut, bas] = [
    ...valeurs['--lx-fond-carte'].matchAll(/(var\(--[\w-]+\)|#[0-9a-f]{3,6})/giu),
  ];
  valeurs['--carte-haut'] = haut[1];
  valeurs['--carte-bas'] = bas[1];
}

test('chaque couleur de section se lit sur les 3 fonds, dans les 2 thèmes', () => {
  for (const [theme, valeurs] of Object.entries(THEMES)) {
    for (const nom of ['aubergine', 'sarcelle', 'rose', 'cerise']) {
      // Les 2 derniers fonds sont les extrémités du dégradé d'une carte du socle.
      for (const fond of [
        '--color-bg',
        '--color-surface',
        '--color-surface-soft',
        '--carte-haut',
        '--carte-bas',
      ]) {
        // 4,5 : le numéro est du texte. Un filet, qui demande 3, passe alors aussi.
        const rapport = contraste(couleur(valeurs, `--section-${nom}`), couleur(valeurs, fond));
        ok(rapport >= 4.5, `${theme} : ${nom} sur ${fond} = ${rapport.toFixed(2)}`);
      }
    }
  }
});

test('les textes, les liens et la couleur principale se lisent sur les 3 fonds, dans les 2 thèmes', () => {
  for (const [theme, valeurs] of Object.entries(THEMES)) {
    for (const nom of ['text', 'text-muted', 'heading', 'link', 'primary', 'accent', 'warning']) {
      for (const fond of ['--color-bg', '--color-surface', '--color-surface-soft']) {
        const mesure = contraste(couleur(valeurs, `--color-${nom}`), couleur(valeurs, fond));
        ok(mesure >= 4.5, `${theme} : --color-${nom} sur ${fond}, ${mesure.toFixed(2)} pour 4,5`);
      }
    }
  }
});

test('les traits et les textes des animations se voient sur leur fond', () => {
  for (const [theme, valeurs] of Object.entries(THEMES)) {
    for (const [nom, seuil] of [
      ['--scene-line', 3],
      ['--scene-accent', 3],
      ['--scene-ink', 4.5],
      ['--scene-muted', 4.5],
      ['--scene-warm', 4.5],
    ]) {
      for (const fond of ['--scene-bg', '--scene-paper']) {
        const mesure = contraste(couleur(valeurs, nom), couleur(valeurs, fond));
        ok(mesure >= seuil, `${theme} : ${nom} sur ${fond}, ${mesure.toFixed(2)} pour ${seuil}`);
      }
    }
    const surAplat = contraste(couleur(valeurs, '--scene-ink'), couleur(valeurs, '--scene-wash'));
    ok(surAplat >= 4.5, `${theme} : --scene-ink sur --scene-wash, ${surAplat.toFixed(2)} pour 4,5`);
  }
});
