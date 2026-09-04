import { CATEGORIES, CATEGORY_STYLES, type Category } from '@/lib/mimica/game';
import type { Difficulty } from '@/lib/mimica/words';

// La dificultad va como sello estampado sobre el papel, no como barra.
const DIFFICULTY_STAMP: Record<Difficulty, { label: string; color: string }> = {
  facil: { label: 'FÁCIL', color: 'text-green-700' },
  medio: { label: 'MEDIO', color: 'text-orange-600' },
  dificil: { label: 'DIFÍCIL', color: 'text-red-600' },
};

// Cada franja se pega con una inclinación distinta: papel recortado a mano.
const STRIP_TILT = [-1, 0.7, -0.6, 0.8, -0.7];

/** Carta de mímica: papel rasgado, franjas recortadas y tipografía temblorosa. */
export function Card({
  words,
  difficulty,
}: {
  words: Record<Category, string>;
  difficulty?: Difficulty;
}) {
  const stamp = difficulty && DIFFICULTY_STAMP[difficulty];

  return (
    <div className="mcard paper-grain h-full w-full flex flex-col select-none px-3 pt-3 pb-8">
      <div className="mcard-title text-center shrink-0 pb-2.5 pl-[5px]">M Í M I C A</div>

      <div className="relative z-[2] flex-1 min-h-0 flex flex-col gap-1.5">
        {CATEGORIES.map((cat, i) => {
          const s = CATEGORY_STYLES[cat];
          return (
            <div
              key={cat}
              className="mstrip flex items-stretch flex-1 min-h-0"
              style={{ transform: `rotate(${STRIP_TILT[i]}deg)` }}
            >
              <span className={`mstrip-band ${s.bg}`} />
              <div className="mstrip-text flex-1 min-w-0 flex flex-col justify-center px-3 py-1.5">
                <div className="mlabel truncate">
                  {s.emoji} {s.label}
                </div>
                <div className="mword text-[17px] mt-0.5 break-words">{words[cat]}</div>
              </div>
            </div>
          );
        })}
      </div>

      {stamp && (
        <div
          className={`mstamp ${stamp.color} absolute right-3 bottom-2 z-[4] text-[13px] px-2.5 py-1`}
        >
          {stamp.label}
        </div>
      )}
    </div>
  );
}

/** Reverso: mismo papel rasgado, cara roja con marco amarillo. */
export function CardBack() {
  return <div className="mback" />;
}
