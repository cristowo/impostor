export * from './words/lol';
export * from './words/clash';
export * from './words/minecraft';

import { LOL_CHAMPIONS } from './words/lol';
import { CLASH_CARDS } from './words/clash';
import { MINECRAFT_ELEMENTS } from './words/minecraft';

export type GameMode = 'lol' | 'clash' | 'minecraft' | 'custom';

export const WORD_LISTS: Record<Exclude<GameMode, 'custom'>, string[]> = {
  lol: LOL_CHAMPIONS,
  clash: CLASH_CARDS,
  minecraft: MINECRAFT_ELEMENTS,
};

export function getRandomWord(mode: Exclude<GameMode, 'custom'>, usedWords: string[] = []): string {
  const list = WORD_LISTS[mode].filter((w) => !usedWords.includes(w));
  if (list.length === 0) return WORD_LISTS[mode][Math.floor(Math.random() * WORD_LISTS[mode].length)];
  return list[Math.floor(Math.random() * list.length)];
}
