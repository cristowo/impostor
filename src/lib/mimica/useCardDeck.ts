import { useEffect, useRef, useState } from 'react';
import { type CardData, drawCard } from './words';

export interface DrawnCard extends CardData {
  id: number;
}

const STORAGE_KEY = 'mimica_cards';

/**
 * Mazo con historial: robar siempre agrega al final y salta a la carta nueva;
 * Anterior/Siguiente solo navegan el historial sin robar ni borrar nada.
 * El historial se persiste en localStorage. Lógica pura, desacoplada de la UI.
 */
export function useCardDeck() {
  const [history, setHistory] = useState<DrawnCard[]>([]);
  const [index, setIndex] = useState(-1);
  const nextId = useRef(0);

  // Restaurar historial guardado al montar.
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const saved = JSON.parse(raw) as { history: DrawnCard[]; index: number };
      if (saved.history?.length) {
        setHistory(saved.history);
        setIndex(saved.index);
        nextId.current = Math.max(...saved.history.map((c) => c.id)) + 1;
      }
    } catch {
      // historial corrupto: se ignora
    }
  }, []);

  // Persistir en cada cambio (el guard evita pisar lo guardado antes de cargar).
  useEffect(() => {
    if (history.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ history, index }));
    }
  }, [history, index]);

  function draw() {
    const card: DrawnCard = { id: nextId.current++, ...drawCard() };
    setHistory((h) => [...h, card]);
    setIndex(history.length); // largo actual === índice de la carta recién agregada
  }

  function prev() {
    setIndex((i) => Math.max(0, i - 1));
  }

  function next() {
    setIndex((i) => Math.min(history.length - 1, i + 1));
  }

  return {
    current: history[index] ?? null,
    index,
    total: history.length,
    canPrev: index > 0,
    canNext: index >= 0 && index < history.length - 1,
    draw,
    prev,
    next,
  };
}
