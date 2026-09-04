'use client';

import { useRef, useState } from 'react';
import { useCardDeck, type DrawnCard } from '@/lib/mimica/useCardDeck';
import { BackButton } from '@/app/BackButton';
import { Card } from './Card';
import { Deck } from './Deck';
import { CardControls } from './CardControls';
import { TornFilters } from '../TornFilters';

type Anim = 'draw' | 'next' | 'prev';
const ANIM_CLASS: Record<Anim, string> = {
  draw: 'anim-draw',
  next: 'anim-next',
  prev: 'anim-prev',
};

// Distancia en px a partir de la cual soltar la carta la descarta.
const FLING_THRESHOLD = 90;

export default function MimicaCards() {
  const deck = useCardDeck();
  const [anim, setAnim] = useState<Anim>('draw');
  // Carta saliente que reproduce el descarte al robar; se limpia al terminar.
  const [ghost, setGhost] = useState<DrawnCard | null>(null);
  // Cambia en cada robo para re-disparar el rebote del mazo.
  const [drawCount, setDrawCount] = useState(0);
  // Arrastre con el dedo: offset mientras se sostiene, destino al soltar.
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [flying, setFlying] = useState<{ x: number; y: number } | null>(null);
  const startPos = useRef({ x: 0, y: 0 });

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

  // Descarte por arrastre: la carta vuela hacia donde se la tiró y recién
  // cuando terminó de salir se roba la siguiente (nunca se ve la de abajo).
  function onPointerDown(e: React.PointerEvent) {
    if (flying) return;
    startPos.current = { x: e.clientX, y: e.clientY };
    setDrag({ x: 0, y: 0 });
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!drag) return;
    setDrag({ x: e.clientX - startPos.current.x, y: e.clientY - startPos.current.y });
  }
  function onPointerUp() {
    if (!drag) return;
    const dist = Math.hypot(drag.x, drag.y);
    // Bajo el umbral vuelve solo a su lugar; sobre el umbral se descarta.
    if (dist > FLING_THRESHOLD) {
      const k = 1400 / dist;
      setFlying({ x: drag.x * k, y: drag.y * k });
    }
    setDrag(null);
  }
  function onCardTransitionEnd(e: React.TransitionEvent) {
    // transform y opacity terminan juntas: solo una debe robar la siguiente.
    if (!flying || e.propertyName !== 'transform') return;
    setFlying(null);
    setGhost(null);
    setAnim('draw');
    setDrawCount((c) => c + 1);
    deck.draw();
  }

  const offset = flying ?? drag;

  const { current } = deck;

  return (
    <div className="relative min-h-screen text-white flex flex-col items-center justify-center gap-6 p-5 bg-[radial-gradient(circle_at_50%_35%,#1f2430_0%,#0a0a0a_72%)]">
      <TornFilters />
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
        <Deck drawCount={drawCount} />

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
            <div
              className="h-full w-full cursor-grab active:cursor-grabbing touch-none"
              style={{
                transform: offset
                  ? `translate(${offset.x}px, ${offset.y}px) rotate(${offset.x / 25}deg)`
                  : undefined,
                opacity: flying ? 0 : 1,
                transition: drag ? 'none' : 'transform 0.4s ease-out, opacity 0.4s ease-out',
              }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onTransitionEnd={onCardTransitionEnd}
            >
              <div className="relative h-full w-full anim-float">
                <Card words={current.words} difficulty={current.difficulty} />
              </div>
            </div>
          </div>
        )}

        {!current && (
          <button
            type="button"
            onClick={handleDraw}
            className="absolute inset-0 z-10 flex items-end justify-center pb-6"
          >
            <p className="text-gray-600 text-sm">Toca el mazo para robar</p>
          </button>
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
