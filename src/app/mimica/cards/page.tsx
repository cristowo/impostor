'use client';

import { useState } from 'react';
import { useCardDeck, type DrawnCard } from '@/lib/mimica/useCardDeck';
import type { Difficulty } from '@/lib/mimica/words';
import { Card } from './Card';
import { Deck } from './Deck';
import { CardControls } from './CardControls';

type Anim = 'draw' | 'next' | 'prev';
const ANIM_CLASS: Record<Anim, string> = {
  draw: 'anim-draw',
  next: 'anim-next',
  prev: 'anim-prev',
};

const DIFFICULTY: Record<Difficulty, { label: string; cls: string }> = {
  facil: { label: 'Fácil', cls: 'bg-green-600/20 text-green-300 border-green-600/40' },
  medio: { label: 'Medio', cls: 'bg-amber-600/20 text-amber-300 border-amber-600/40' },
  dificil: { label: 'Difícil', cls: 'bg-red-600/20 text-red-300 border-red-600/40' },
};

export default function MimicaCards() {
  const deck = useCardDeck();
  const [anim, setAnim] = useState<Anim>('draw');
  // Carta saliente que reproduce el descarte al robar; se limpia al terminar.
  const [ghost, setGhost] = useState<DrawnCard | null>(null);

  function handleDraw() {
    if (deck.current) setGhost(deck.current);
    setAnim('draw');
    deck.draw();
  }
  function handlePrev() {
    setAnim('prev');
    deck.prev();
  }
  function handleNext() {
    setAnim('next');
    deck.next();
  }

  const { current } = deck;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-between p-6">
      {/* Encabezado */}
      <div className="text-center">
        <p className="text-gray-400 text-sm">Mímica</p>
        <h1 className="text-2xl font-bold text-orange-400">Cartas</h1>
        <p className="text-gray-500 text-xs mt-1">
          {deck.total > 0 ? `Carta ${deck.index + 1} de ${deck.total}` : 'Roba una carta del mazo'}
        </p>
      </div>

      {/* Mesa: mazo + carta actual + dificultad */}
      <div className="flex flex-col items-center gap-3 w-full max-w-[280px]">
        <div className="relative w-full aspect-[5/7] [perspective:1200px]">
          <Deck />

          {ghost && (
            <div
              key={ghost.id}
              className="absolute inset-0 z-20 anim-discard"
              onAnimationEnd={() => setGhost(null)}
            >
              <Card words={ghost.words} />
            </div>
          )}

          {current && (
            <div key={current.id} className={`absolute inset-0 z-10 ${ANIM_CLASS[anim]}`}>
              <Card words={current.words} />
            </div>
          )}

          {!current && (
            <div className="absolute inset-0 z-10 flex items-end justify-center pb-6 pointer-events-none">
              <p className="text-gray-600 text-sm">Toca «Nueva» para robar</p>
            </div>
          )}
        </div>

        {current && (
          <span
            className={`text-xs font-bold uppercase tracking-wide px-3 py-1 rounded-full border ${DIFFICULTY[current.difficulty].cls}`}
          >
            {DIFFICULTY[current.difficulty].label}
          </span>
        )}
      </div>

      {/* Controles */}
      <CardControls
        canPrev={deck.canPrev}
        canNext={deck.canNext}
        onPrev={handlePrev}
        onNext={handleNext}
        onDraw={handleDraw}
      />
    </div>
  );
}
