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

export function drawCard(): Record<Category, string> {
  const cards = cardsData.cartas;
  const card = cards[Math.floor(Math.random() * cards.length)];
  const result = {} as Record<Category, string>;
  for (const [key, cat] of Object.entries(JSON_TO_CATEGORY)) {
    result[cat] = (card.palabras as Record<string, { texto: string }>)[key].texto;
  }
  return result;
}
