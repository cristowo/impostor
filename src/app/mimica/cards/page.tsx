'use client';

import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import { CATEGORIES, CATEGORY_STYLES, type Category } from '@/lib/mimica/game';
import { getMimicaWord } from '@/lib/mimica/words';

export default function MimicaCards() {
  const [category, setCategory] = useState<Category | null>(null);
  const [word, setWord] = useState<string | null>(null);

  function draw() {
    const next = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    setCategory(next);
    setWord(getMimicaWord(next));
  }

  const style = category ? CATEGORY_STYLES[category] : null;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6 gap-8">
      <div className="text-center">
        <p className="text-gray-400 text-sm">Mímica</p>
        <h1 className="text-2xl font-bold text-orange-400">Cartas</h1>
      </div>

      <div className={`w-full max-w-sm rounded-3xl p-10 text-center shadow-2xl transition-colors ${style?.bg ?? 'bg-gray-800'}`}>
        {style ? (
          <>
            <div className="text-6xl mb-4">{style.emoji}</div>
            <p className="text-white/80 text-sm uppercase tracking-widest font-semibold mb-2">{style.label}</p>
            {word ? (
              <p className="text-white text-3xl font-black leading-tight">{word}</p>
            ) : (
              <p className="text-white/60 text-lg italic">
                (Sin palabras cargadas para "{style.label}")
              </p>
            )}
          </>
        ) : (
          <p className="text-gray-500">Toca el botón para sacar una carta</p>
        )}
      </div>

      <button
        onClick={draw}
        className="w-full max-w-sm bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 text-lg transition-colors"
      >
        <Shuffle size={22} />
        {category ? 'Otra carta' : 'Nueva carta'}
      </button>
    </div>
  );
}
