import { CATEGORIES, CATEGORY_STYLES, type Category } from '@/lib/mimica/game';
import type { Difficulty } from '@/lib/mimica/words';

// Dificultad integrada como borde inferior: amarillo fácil, naranja medio, rojo difícil.
const DIFFICULTY_BAR: Record<Difficulty, { label: string; bar: string; text: string }> = {
  facil: { label: 'Fácil', bar: 'bg-yellow-400', text: 'text-gray-900' },
  medio: { label: 'Medio', bar: 'bg-orange-500', text: 'text-gray-900' },
  dificil: { label: 'Difícil', bar: 'bg-red-600', text: 'text-white' },
};

/**
 * Diseño PROVISIONAL de la carta: solo estructura (título, contenido, márgenes).
 * El aspecto definitivo se reemplaza aquí sin tocar la lógica del mazo.
 */
export function Card({
  words,
  difficulty,
}: {
  words: Record<Category, string>;
  difficulty?: Difficulty;
}) {
  return (
    <div className="h-full w-full rounded-2xl bg-white shadow-2xl ring-1 ring-black/10 flex flex-col overflow-hidden select-none">
      {/* Título */}
      <div className="text-center text-[10px] font-bold tracking-[0.25em] text-gray-400 py-1.5 border-b border-gray-200">
        MIMICA
      </div>

      {/* Contenido */}
      <div className="flex-1 flex flex-col gap-1.5 p-2">
        {CATEGORIES.map((cat) => {
          const s = CATEGORY_STYLES[cat];
          return (
            <div
              key={cat}
              className={`${s.bg} ${s.text} rounded-xl px-2.5 flex items-center gap-2 flex-1`}
            >
              <span className="text-xl shrink-0">{s.emoji}</span>
              <span className="text-[9px] font-semibold uppercase tracking-wide opacity-80 shrink-0 w-14 leading-tight">
                {s.label}
              </span>
              <span className="font-black text-sm leading-tight text-right flex-1">
                {words[cat]}
              </span>
            </div>
          );
        })}
      </div>

      {/* Dificultad: borde inferior */}
      {difficulty && (
        <div
          className={`${DIFFICULTY_BAR[difficulty].bar} ${DIFFICULTY_BAR[difficulty].text} text-center text-[10px] font-bold uppercase tracking-widest py-1`}
        >
          {DIFFICULTY_BAR[difficulty].label}
        </div>
      )}
    </div>
  );
}

/** Reverso provisional usado por el mazo. */
export function CardBack() {
  return (
    <div className="h-full w-full rounded-2xl bg-gradient-to-br from-orange-700 to-orange-950 ring-1 ring-black/30 shadow-xl flex items-center justify-center">
      <div className="w-2/3 h-2/3 rounded-xl border-2 border-orange-400/30" />
    </div>
  );
}
