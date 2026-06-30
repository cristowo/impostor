import { CardBack } from './Card';

// 6 cartas apiladas con offset y rotación sutil para dar volumen al mazo.
const STACK = [0, 1, 2, 3, 4, 5];

/** Mazo físico: siempre visible, nunca desaparece. Es el origen del robo. */
export function Deck() {
  return (
    <div className="absolute inset-0 [transform:translateY(18px)_scale(0.94)_rotateX(6deg)]">
      {STACK.map((i) => (
        <div
          key={i}
          className="absolute inset-0"
          style={{
            transform: `translate(${i * -1.5}px, ${i * -2}px) rotate(${(i - 2.5) * 0.7}deg)`,
            zIndex: STACK.length - i,
          }}
        >
          <CardBack />
        </div>
      ))}
    </div>
  );
}
