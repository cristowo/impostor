'use client';

import { Users } from 'lucide-react';
import type { ImpostorGame } from './hooks/useImpostorGame';

const GRADIENT: Record<string, string> = {
  lol: 'from-yellow-200 to-yellow-600',
  clash: 'from-blue-200 to-blue-600',
  minecraft: 'from-green-200 to-green-600',
  custom: 'from-purple-200 to-purple-600',
};

const BORDER: Record<string, string> = {
  lol: 'border-yellow-600/50 shadow-[0_0_15px_rgba(234,179,8,0.2)]',
  clash: 'border-blue-600/50 shadow-[0_0_15px_rgba(59,130,246,0.2)]',
  minecraft: 'border-green-600/50 shadow-[0_0_15px_rgba(34,197,94,0.2)]',
  custom: 'border-purple-600/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]',
};

export function PassScreen({ game }: { game: ImpostorGame }) {
  const { currentPlayer, gameMode, setGameState } = game;
  const gradient = GRADIENT[gameMode] ?? GRADIENT.lol;
  const border = BORDER[gameMode] ?? BORDER.lol;

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-md">
        <Users size={64} className="mx-auto text-blue-400 mb-6 opacity-80" />
        <h2 className="text-2xl font-bold text-blue-100 mb-4 uppercase tracking-wide">Pásale el dispositivo al</h2>
        <h1 className={`text-5xl font-black text-transparent bg-clip-text mb-12 bg-gradient-to-b ${gradient}`}>
          JUGADOR {currentPlayer}
        </h1>
        <button
          onClick={() => setGameState('reveal')}
          className={`w-full py-5 bg-slate-800 border text-white font-bold text-xl rounded-lg hover:bg-slate-700 transition-all ${border}`}
        >
          Soy el Jugador {currentPlayer}
        </button>
      </div>
    </div>
  );
}
