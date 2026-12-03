// Tient à jour un ticket GitHub par sujet, pour que les remarques et les échecs arrivent par
// courriel au propriétaire du dépôt : les commits de l'éditeur Pages CMS sont faits par une
// application, que GitHub ne prévient pas. Lancé par .github/workflows/pages.yml.
//   node scripts/issue-report.mjs relecture     OUTCOME=success|failure, lit relecture.txt
//   node scripts/issue-report.mjs publication   RESULTS=résultats des tâches, séparés par des virgules
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const TITLES = {
  relecture: 'Relecture du contenu : des points à reprendre',
  publication: 'La publication du site a échoué',
};

const [kind] = process.argv.slice(2);
const repo = process.env.GITHUB_REPOSITORY ?? '';
const owner = process.env.OWNER ?? '';
const runUrl = `${process.env.GITHUB_SERVER_URL}/${repo}/actions/runs/${process.env.GITHUB_RUN_ID}`;

function gh(...args) {
  return execFileSync('gh', [...args, '--repo', repo], { encoding: 'utf8' }).trim();
}

function openIssue(title) {
  const issues = JSON.parse(
    gh(
      'issue',
      'list',
      '--state',
      'open',
      '--search',
      `"${title}" in:title`,
      '--json',
      'number,title',
    ),
  );
  return issues.find((issue) => issue.title === title)?.number;
}

function report(title, body) {
  const number = openIssue(title);
  if (number) {
    gh('issue', 'edit', String(number), '--body', body);
    return;
  }
  try {
    gh('issue', 'create', '--title', title, '--body', body, '--assignee', owner);
  } catch {
    gh('issue', 'create', '--title', title, '--body', body);
  }
}

function close(title, comment) {
  const number = openIssue(title);
  if (number) gh('issue', 'close', String(number), '--comment', comment);
}

/** Les remarques de chaque test raté, lues dans la sortie texte de Vitest : son différentiel
 * liste les éléments en trop, une ligne `+   "…"` par remarque. */
function remarks() {
  if (!existsSync('relecture.txt')) return [];
  const found = [];
  let current;
  for (const raw of readFileSync('relecture.txt', 'utf8').split('\n')) {
    const line = raw.replace(/\x1b\[[0-9;]*m/g, '');
    const failed = line.match(/^\s*FAIL\s+\S+\s+>\s+(.*)$/);
    if (failed) {
      current = { title: failed[1].split(' > ').join(' : '), items: [] };
      found.push(current);
      continue;
    }
    const item = line.match(/^\+\s+"(.*)",?$/);
    if (item && current) current.items.push(item[1].replace(/\\"/g, '"'));
  }
  return found;
}

if (kind === 'relecture') {
  if (process.env.OUTCOME === 'success') {
    close(TITLES.relecture, 'La dernière relecture ne relève plus rien : tout est corrigé.');
  } else {
    const sections = remarks().map(
      ({ title, items }) =>
        `### ${title}\n\n${items.length ? items.map((item) => `- ${item}`).join('\n') : '- Voir le détail ci-dessous.'}`,
    );
    report(
      TITLES.relecture,
      [
        'La relecture automatique relève des points à reprendre dans le contenu. Le site est publié quand même : ces remarques ne bloquent rien.',
        ...sections,
        `Détail du contrôle : ${runUrl}`,
        'Ce ticket se met à jour à chaque modification, et se ferme seul quand tout est corrigé.',
      ].join('\n\n'),
    );
  }
} else if (kind === 'publication') {
  const results = (process.env.RESULTS ?? '').split(',');
  if (results.includes('failure')) {
    report(
      TITLES.publication,
      [
        'La dernière modification n’a pas été publiée : un contrôle bloquant a échoué. Le site en ligne garde sa version précédente.',
        `Détail : ${runUrl}`,
        'Ce ticket se ferme seul à la prochaine publication réussie.',
      ].join('\n\n'),
    );
  } else if (results.every((result) => result === 'success')) {
    close(TITLES.publication, 'La publication fonctionne de nouveau.');
  }
} else {
  console.error('Usage : node scripts/issue-report.mjs relecture|publication');
  process.exitCode = 1;
}
