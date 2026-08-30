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

const STAR_CHANCE = 1;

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
  // 1 de cada 4 cartas marca una casilla (nunca la celeste "Todos juegan")
  // con "*": esa palabra tambien la juegan todos.
  if (Math.random() < STAR_CHANCE) {
    const cats = (Object.values(JSON_TO_CATEGORY) as Category[]).filter((c) => c !== 'todos');
    const cat = cats[Math.floor(Math.random() * cats.length)];
    words[cat] = `* ${words[cat]}`;
  }
  return { words, difficulty: card.dificultad as Difficulty };
}
