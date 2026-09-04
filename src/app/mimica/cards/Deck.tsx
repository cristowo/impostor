import { CardBack } from './Card';

// Posiciones del mazo, de la carta del fondo hacia la de arriba. La última es
// la de salida: ahí va a parar la carta que se acaba de robar, fuera de la pila.
const SLOTS = [
  { x: -9, y: 11, r: -3.6, o: 1 },
  { x: 9, y: 8, r: 2.9, o: 1 },
  { x: -6, y: 5, r: -2.2, o: 1 },
  { x: 6, y: 3, r: 2, o: 1 },
  { x: -3, y: 1, r: -1, o: 1 },
  { x: 0, y: 0, r: 0.7, o: 1 },
  { x: 26, y: -30, r: 13, o: 0 },
];
const TOP = SLOTS.length - 1;

/**
 * Mazo físico. Cada robo corre todas las cartas un lugar hacia arriba: la de
 * arriba sale de la pila y entra una nueva por el fondo. El truco es la `key`:
 * al derivarse de `drawCount` cada carta conserva su identidad mientras cambia
 * de posición, así el navegador puede interpolar el movimiento.
 */
export function Deck({ drawCount }: { drawCount: number }) {
  return (
    <div className="absolute inset-0">
      {SLOTS.map((slot, i) => (
        <div
          key={drawCount + (TOP - i)}
          className="absolute inset-0 transition-all duration-500 ease-out"
          style={{
            transform: `translate(${slot.x}px, ${slot.y}px) rotate(${slot.r}deg)`,
            opacity: slot.o,
            zIndex: i,
          }}
        >
          <CardBack />
        </div>
      ))}
    </div>
  );
}
