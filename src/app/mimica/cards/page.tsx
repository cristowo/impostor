'use client';

import { useState } from 'react';
import { useCardDeck, type DrawnCard } from '@/lib/mimica/useCardDeck';
import { BackButton } from '@/app/BackButton';
import { Card } from './Card';
import { Deck } from './Deck';
import { CardControls } from './CardControls';

type Anim = 'draw' | 'next' | 'prev';
const ANIM_CLASS: Record<Anim, string> = {
  draw: 'anim-draw',
  next: 'anim-next',
  prev: 'anim-prev',
};

export default function MimicaCards() {
  const deck = useCardDeck();
  const [anim, setAnim] = useState<Anim>('draw');
  // Carta saliente que reproduce el descarte al robar; se limpia al terminar.
  const [ghost, setGhost] = useState<DrawnCard | null>(null);
  // Cambia en cada robo para re-disparar el rebote del mazo.
  const [drawCount, setDrawCount] = useState(0);

  function handleDraw() {
    if (deck.current) setGhost(deck.current);
    setAnim('draw');
    setDrawCount((c) => c + 1);
    deck.draw();
  }
  function handlePrev() {
    setGhost(null);
    setAnim('prev');
    deck.prev();
  }
  function handleNext() {
    setGhost(null);
    setAnim('next');
    deck.next();
  }

  const { current } = deck;

  return (
    <div className="relative min-h-screen text-white flex flex-col items-center justify-center gap-6 p-5 bg-[radial-gradient(circle_at_50%_35%,#1f2430_0%,#0a0a0a_72%)]">
      <BackButton />
      {/* Encabezado compacto */}
      <div className="text-center">
        <h1 className="text-xl font-bold text-orange-400">Cartas · Mímica</h1>
        <p className="text-gray-400 text-xs mt-0.5 font-mono">
          {deck.total > 0 ? `${deck.index + 1} / ${deck.total}` : 'Roba una carta del mazo'}
        </p>
      </div>

      {/* Mesa: mazo + carta actual + dificultad */}
      <div className="relative w-full max-w-[320px] aspect-[5/7] [perspective:1200px]">
        <Deck key={`deck-${drawCount}`} />

        {ghost && (
          <div
            key={`ghost-${ghost.id}`}
            className="absolute inset-0 z-20 anim-discard"
            onAnimationEnd={() => setGhost(null)}
          >
            <Card words={ghost.words} difficulty={ghost.difficulty} />
          </div>
        )}

        {current && (
          <div key={`card-${current.id}`} className={`absolute inset-0 z-10 ${ANIM_CLASS[anim]}`}>
            <div className="relative h-full w-full anim-float">
              <Card words={current.words} difficulty={current.difficulty} />
            </div>
          </div>
        )}

        {!current && (
          <div className="absolute inset-0 z-10 flex items-end justify-center pb-6 pointer-events-none">
            <p className="text-gray-600 text-sm">Toca «Nueva» para robar</p>
          </div>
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
