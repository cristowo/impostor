'use client';

import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import { CATEGORIES, CATEGORY_STYLES, type Category } from '@/lib/mimica/game';
import { getMimicaWord } from '@/lib/mimica/words';

function drawWords(): Record<Category, string | null> {
  const entry = {} as Record<Category, string | null>;
  for (const category of CATEGORIES) {
    entry[category] = getMimicaWord(category);
  }
  return entry;
}

export default function MimicaCards() {
  const [words, setWords] = useState<Record<Category, string | null> | null>(null);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6 gap-6">
      <div className="text-center">
        <p className="text-gray-400 text-sm">Mímica</p>
        <h1 className="text-2xl font-bold text-orange-400">Cartas</h1>
        <p className="text-gray-500 text-xs mt-1">
          Actúa según el color en el que esté tu equipo en el tablero
        </p>
      </div>

      <div className="w-full max-w-sm space-y-2.5">
        {words === null ? (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center text-gray-500">
            Toca el botón para sacar una carta
          </div>
        ) : (
          CATEGORIES.map((category) => {
            const style = CATEGORY_STYLES[category];
            const word = words[category];
            return (
              <div
                key={category}
                className={`${style.bg} ${style.text} rounded-2xl px-4 py-3 flex items-center gap-3 shadow-lg`}
              >
                <span className="text-2xl shrink-0">{style.emoji}</span>
                <span className="text-xs font-semibold uppercase tracking-wide opacity-80 shrink-0 w-24">
                  {style.label}
                </span>
                <span className="font-black text-lg leading-tight text-right flex-1">
                  {word ?? '—'}
                </span>
              </div>
            );
          })
        )}
      </div>

      <button
        onClick={() => setWords(drawWords())}
        className="w-full max-w-sm bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 text-lg transition-colors"
      >
        <Shuffle size={22} />
        {words ? 'Otra carta' : 'Nueva carta'}
      </button>
    </div>
  );
}
