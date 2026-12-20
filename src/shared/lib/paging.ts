/**
 * Lecture écran par écran, reprise des sites « Comprendre ses schémas » et « Négociation et leadership ».
 *
 * Écran suivant : le premier bloc qui n'était pas entièrement visible remonte juste sous la barre collée en haut.
 * S'il commence déjà en haut de l'écran, la recherche descend dans ses enfants. Aucun texte n'est ni sauté ni coupé.
 * Appuis rapides : le calcul part de la cible du saut en cours, pas de la position atteinte pendant le mouvement.
 *
 * L'en-tête est collé avec un `top` négatif : sur téléphone, sa première rangée défile et seuls les liens du menu
 * restent (voir `docs/PARCOURS.md`). Sa hauteur visible dépend donc de la position : `headerBottomAt` la calcule.
 */
const GAP = 14; // espace entre la barre et le haut du bloc
const MIN_STEP = 48; // un saut plus petit ne vaut pas la peine
const OVERLAP = 64; // recouvrement quand aucun bloc ne convient

interface Box {
  el: HTMLElement;
  top: number;
  bottom: number;
}
let pending: { target: number; at: number } | null = null;

const main = () => document.getElementById('contenu') ?? document.body;
const header = () => document.querySelector<HTMLElement>('[data-site-header]');

/** Bas de l'en-tête dans l'écran quand la page est défilée de `y`. */
function headerBottomAt(y: number): number {
  const h = header();
  if (!h) return 0;
  const style = getComputedStyle(h);
  const height = h.offsetHeight;
  if (style.position !== 'sticky') return Math.max(0, height - y);
  const pinned = height + (parseFloat(style.top) || 0);
  return Math.max(pinned, height - y);
}

/** Bas de la zone lisible : le haut du bouton « Écran suivant », ou le bas de l'écran. */
function lowLine(): number {
  const button = document.querySelector('[data-screen-next]')?.getBoundingClientRect();
  const low = button && button.height ? button.top - 6 : window.innerHeight;
  return low > headerBottomAt(window.scrollY) + 120 ? low : window.innerHeight;
}

/** Bas du contenu de la page, pied de page exclu. */
function contentBottom(): number {
  const wraps = kids(main());
  const lastBox = wraps.at(-1);
  const last = lastBox ? deepBottom(lastBox.el) : 0;
  return last || main().getBoundingClientRect().bottom + window.scrollY;
}

/** Bas du dernier bloc visible, sans les marges intérieures de ses parents. */
function deepBottom(el: HTMLElement, depth = 0): number {
  const ks = kids(el);
  if (!ks.length || depth > 4) return el.getBoundingClientRect().bottom + window.scrollY;
  const lowest = ks.reduce((a, b) => (b.bottom > a.bottom ? b : a));
  return Math.max(...ks.map((k) => k.bottom), depth < 4 ? deepBottom(lowest.el, depth + 1) : 0);
}

function maxScroll(): number {
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  return Math.max(0, Math.min(limit, contentBottom() + 8 - lowLine()));
}

function from(): number {
  if (
    pending &&
    performance.now() - pending.at < 700 &&
    Math.abs(window.scrollY - pending.target) > 2
  ) {
    return pending.target;
  }
  pending = null;
  return window.scrollY;
}

/** La page tient dans l'écran, est déjà en haut, déjà en bas ; part déjà lue. */
export function readState() {
  const max = maxScroll();
  const y = from();
  return {
    fits: max < 24,
    top: y <= 4,
    end: y >= max - 6,
    ratio: max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1,
  };
}

function kids(el: Element): Box[] {
  const out: Box[] = [];
  for (const c of Array.from(el.children)) {
    if (!(c instanceof HTMLElement) || c.offsetParent === null) continue;
    if (c.checkVisibility && !c.checkVisibility()) continue; // contenu d'un bloc replié
    const position = getComputedStyle(c).position;
    if (position === 'fixed' || position === 'sticky') continue;
    const r = c.getBoundingClientRect();
    if (r.height < 1) continue;
    out.push({ el: c, top: r.top + window.scrollY, bottom: r.bottom + window.scrollY });
  }
  return out;
}

/** Premier bloc coupé par le bas de l'écran (`cut`) et qui commence assez loin sous le haut (`line`). */
function breakAfter(root: Element, line: number, cut: number, depth = 0): Box | null {
  if (depth > 9) return null;
  const far = line + Math.max(MIN_STEP, (cut - line) * 0.35);
  const cutItems = kids(root).filter((b) => b.bottom > cut - 4);
  if (!cutItems.length) return null;
  const first = cutItems.reduce((a, b) => (b.top < a.top ? b : a));
  if (first.top > far) return first;
  const inner = breakAfter(first.el, line, cut, depth + 1);
  if (inner) return inner;
  return (
    cutItems.filter((b) => b !== first && b.top > far).sort((a, b) => a.top - b.top)[0] ?? null
  );
}

/** Haut de la première ligne de texte qui n'était pas entièrement lisible : le saut ne la dépasse jamais. */
function firstUnread(line: number, cut: number): number {
  let best = Infinity;
  const walker = document.createTreeWalker(main(), NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement;
    if (!walker.currentNode.textContent?.trim() || !el || el.closest('svg')) continue;
    if (el.checkVisibility && !el.checkVisibility()) continue;
    const box = el.getBoundingClientRect();
    if (box.bottom + window.scrollY <= cut || box.top + window.scrollY >= best) continue;
    range.selectNodeContents(walker.currentNode);
    for (const r of Array.from(range.getClientRects())) {
      const t = r.top + window.scrollY;
      if (r.height >= 4 && r.bottom + window.scrollY > cut && t > line) best = Math.min(best, t);
    }
  }
  return best;
}

function allTops(root: Element, depth = 0, out: number[] = []): number[] {
  if (depth > 9) return out;
  for (const b of kids(root)) {
    out.push(b.top);
    if (b.bottom - b.top > 80) allTops(b.el, depth + 1, out);
  }
  return out;
}

function scrollTo(y: number, calm: boolean) {
  const target = Math.round(Math.max(0, Math.min(y, maxScroll())));
  pending = { target, at: performance.now() };
  window.scrollTo({ top: target, behavior: calm ? 'instant' : 'smooth' });
}

/** Place `blockTop` juste sous la barre, en tenant compte de la hauteur qu'aura la barre à l'arrivée. */
function landing(blockTop: number): number {
  let y = blockTop - headerBottomAt(blockTop) - GAP;
  y = blockTop - headerBottomAt(Math.max(0, y)) - GAP;
  return y;
}

/** Descend d'un écran. Faux si la page est déjà en bas. `calm` : sans mouvement. */
export function pageDown(calm: boolean): boolean {
  if (readState().end) return false;
  const cur = from();
  const top = headerBottomAt(cur);
  const low = lowLine();
  const b = breakAfter(main(), cur + top, cur + low);
  const ok = !!b && landing(b.top) > cur + MIN_STEP;
  const wanted = ok ? landing(b.top) : cur + (low - top) - OVERLAP;
  const unread = landing(firstUnread(cur + top, cur + low));
  scrollTo(unread > cur + MIN_STEP ? Math.min(wanted, unread) : wanted, calm);
  // l'œil retrouve tout de suite où reprendre
  if (ok && !calm)
    b.el.animate?.([{ opacity: 0.4 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
  return true;
}

/** Remonte d'un écran. Faux si la page est déjà en haut. */
export function pageUp(calm: boolean): boolean {
  if (readState().top) return false;
  const cur = from();
  const top = headerBottomAt(cur);
  const low = lowLine();
  const line = cur + top;
  const wanted = line - (low - top) + GAP;
  const tops = allTops(main())
    .filter((t) => t >= wanted && t < line - MIN_STEP)
    .sort((a, b) => a - b);
  const first = tops[0];
  scrollTo(first !== undefined ? landing(first) : cur - (low - top) + OVERLAP, calm);
  return true;
}

/** Ce que l'on tape ou que l'on manipule garde ses touches : champs, listes, lecteur d'animation, fenêtres. */
const KEEPS_KEYS =
  'input, textarea, select, [contenteditable], [role="tab"], [role="radio"], [role="slider"], [role="dialog"], dialog, figure, video, audio';
/** Un lien, un bouton ou un résumé garde Entrée et Espace pour lui. */
const CONTROL = 'a, button, summary, [role="button"], [role="switch"], [role="checkbox"]';

export type PagingMove = 'down' | 'up' | null;

/**
 * Le geste demandé par une touche, ou rien. Entrée, Espace, → et Page suivante descendent ;
 * Maj + Espace, ← et Page précédente remontent. Fonction pure : testée sans navigateur.
 */
export function pagingMove(
  key: string,
  mods: { shift: boolean; alt: boolean; ctrl: boolean; meta: boolean },
  target: { keepsKeys: boolean; isControl: boolean },
): PagingMove {
  if (mods.alt || mods.ctrl || mods.meta || target.keepsKeys) return null;
  const press = key === 'Enter' || key === ' ';
  if (key === 'ArrowRight' || key === 'PageDown') return 'down';
  if (key === 'ArrowLeft' || key === 'PageUp') return 'up';
  if (target.isControl) return null;
  if (press && !mods.shift) return 'down';
  if (key === ' ' && mods.shift) return 'up';
  return null;
}

/** Décrit l'élément qui reçoit la touche, pour `pagingMove`. */
export function describeTarget(t: EventTarget | null): { keepsKeys: boolean; isControl: boolean } {
  const el = t instanceof Element ? t : null;
  return { keepsKeys: !!el?.closest(KEEPS_KEYS), isControl: !!el?.closest(CONTROL) };
}
