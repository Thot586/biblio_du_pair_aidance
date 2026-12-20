import { describe, expect, it } from 'vitest';
import { pagingMove } from './paging';

const none = { shift: false, alt: false, ctrl: false, meta: false };
const page = { keepsKeys: false, isControl: false };

describe('pagingMove', () => {
  it('descend avec Entrée, Espace, flèche droite et Page suivante', () => {
    for (const key of ['Enter', ' ', 'ArrowRight', 'PageDown']) {
      expect(pagingMove(key, none, page)).toBe('down');
    }
  });

  it('remonte avec Maj + Espace, flèche gauche et Page précédente', () => {
    expect(pagingMove(' ', { ...none, shift: true }, page)).toBe('up');
    expect(pagingMove('ArrowLeft', none, page)).toBe('up');
    expect(pagingMove('PageUp', none, page)).toBe('up');
  });

  it('laisse Entrée et Espace à un lien ou à un bouton', () => {
    const control = { keepsKeys: false, isControl: true };
    expect(pagingMove('Enter', none, control)).toBeNull();
    expect(pagingMove(' ', none, control)).toBeNull();
    expect(pagingMove('ArrowRight', none, control)).toBe('down');
  });

  it('laisse toutes ses touches à un champ, une liste ou au lecteur d’animation', () => {
    const field = { keepsKeys: true, isControl: false };
    for (const key of ['Enter', ' ', 'ArrowRight', 'ArrowLeft', 'PageDown']) {
      expect(pagingMove(key, none, field)).toBeNull();
    }
  });

  it('ne réagit pas avec Ctrl, Alt ou Cmd, ni aux autres touches', () => {
    expect(pagingMove('ArrowRight', { ...none, ctrl: true }, page)).toBeNull();
    expect(pagingMove('ArrowRight', { ...none, alt: true }, page)).toBeNull();
    expect(pagingMove('Enter', { ...none, meta: true }, page)).toBeNull();
    expect(pagingMove('a', none, page)).toBeNull();
  });
});
