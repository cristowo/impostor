import { CardBack } from './Card';

// Cartas repartidas alrededor del centro para que el mazo asome por todos los bordes.
const STACK = [
  { x: -7, y: -9, r: -3 },
  { x: 8, y: -6, r: 2.5 },
  { x: -5, y: 7, r: -2 },
  { x: 6, y: 9, r: 3 },
  { x: 0, y: -4, r: -1 },
  { x: 3, y: 5, r: 1.5 },
];

/** Mazo físico: siempre visible detrás de la carta, asomando por los bordes. */
export function Deck() {
  return (
    <div className="absolute inset-0 anim-deck-bounce">
      {STACK.map((c, i) => (
        <div
          key={i}
          className="absolute inset-0"
          style={{ transform: `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg)`, zIndex: i }}
        >
          <CardBack />
        </div>
      ))}
    </div>
  );
}
