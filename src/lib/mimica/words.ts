import type { Category } from './game';

export const MIMICA_WORDS: Record<Category, string[]> = {
  objeto:  ['Paraguas', 'Bicicleta', 'Tijeras', 'Linterna', 'Mochila'],
  accion:  ['Nadar', 'Bailar', 'Cocinar', 'Manejar', 'Dormir'],
  dificil: ['Telepatía', 'Democracia', 'Nostalgia', 'Inflación', 'Burocracia'],
  varios:  ['Superhéroe', 'Fantasma', 'Robot', 'Dinosaurio', 'Pirata'],
  todos:   ['Cantar', 'Reír', 'Saltar', 'Aplaudir', 'Gritar'],
};

export function getMimicaWord(category: Category): string | null {
  const list = MIMICA_WORDS[category];
  if (list.length === 0) return null;
  return list[Math.floor(Math.random() * list.length)];
}
