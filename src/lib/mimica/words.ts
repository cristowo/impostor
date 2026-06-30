import type { Category } from './game';
import cardsData from './cards.json';

// P→varios, O→objeto, A→accion, D→dificil, TJ→todos
const JSON_TO_CATEGORY: Record<string, Category> = {
  P: 'varios',
  O: 'objeto',
  A: 'accion',
  D: 'dificil',
  TJ: 'todos',
};

export type Difficulty = 'facil' | 'medio' | 'dificil';

export interface CardData {
  words: Record<Category, string>;
  difficulty: Difficulty;
}

export function drawCard(): CardData {
  const cards = cardsData.cartas;
  const card = cards[Math.floor(Math.random() * cards.length)];
  const words = {} as Record<Category, string>;
  for (const [key, cat] of Object.entries(JSON_TO_CATEGORY)) {
    words[cat] = (card.palabras as Record<string, { texto: string }>)[key].texto;
  }
  return { words, difficulty: card.dificultad as Difficulty };
}
