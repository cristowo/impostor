import type { Category } from './game';

export const MIMICA_WORDS: Record<Exclude<Category, 'inicio' | 'meta'>, string[]> = {
  objeto:  [],
  accion:  [],
  dificil: [],
  varios:  [],
  todos:   [],
};

export function getMimicaWord(category: Exclude<Category, 'inicio' | 'meta'>): string | null {
  const list = MIMICA_WORDS[category];
  if (list.length === 0) return null;
  return list[Math.floor(Math.random() * list.length)];
}
