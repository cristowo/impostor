'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Dices } from 'lucide-react';

const DICE_FACES = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const MAX_DICE = 9;
const ROLL_TICKS = 10;

export default function DiceGame() {
  const [count, setCount] = useState(2);
  const [values, setValues] = useState<number[]>([]);
  const [rolling, setRolling] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  function roll() {
    if (rolling) return;
    setRolling(true);
    let ticks = 0;
    intervalRef.current = setInterval(() => {
      setValues(Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1));
      ticks++;
      if (ticks >= ROLL_TICKS) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setRolling(false);
      }
    }, 80);
  }

  const total = values.reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col p-6 gap-8">
      <div className="w-full max-w-lg mx-auto flex items-center gap-3">
        <Link href="/decision" className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft size={22} />
        </Link>
        <Dices className="text-indigo-400" size={24} />
        <h1 className="text-xl font-bold text-indigo-400">Dados</h1>
      </div>

      <div className="w-full max-w-lg mx-auto space-y-3">
        <p className="text-sm text-gray-400 uppercase tracking-wider font-semibold">Cantidad de dados</p>
        <div className="grid grid-cols-9 gap-1.5">
          {Array.from({ length: MAX_DICE }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => setCount(n)}
              disabled={rolling}
              className={`py-2.5 rounded-lg text-sm font-bold border transition-all disabled:opacity-50 ${
                count === n
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 w-full max-w-lg mx-auto flex flex-col items-center justify-center gap-6">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {values.length === 0 ? (
            <p className="text-gray-500 text-center">
              Presiona "Lanzar" para tirar {count} dado{count > 1 ? 's' : ''}
            </p>
          ) : (
            values.map((v, i) => (
              <div
                key={i}
                className="w-16 h-16 lg:w-20 lg:h-20 bg-gray-900 border border-gray-700 rounded-2xl flex items-center justify-center text-5xl select-none shadow-lg"
              >
                {DICE_FACES[v]}
              </div>
            ))
          )}
        </div>
        {values.length > 0 && !rolling && (
          <p className="text-2xl font-black text-white">
            Total: <span className="text-indigo-400">{total}</span>
          </p>
        )}
      </div>

      <button
        onClick={roll}
        disabled={rolling}
        className="w-full max-w-lg mx-auto bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 text-lg transition-colors"
      >
        <Dices size={24} />
        {rolling ? 'Lanzando...' : 'Lanzar'}
      </button>
    </div>
  );
}
