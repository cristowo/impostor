'use client';

import { RotateCcw } from 'lucide-react';
import type { ImpostorGame } from './hooks/useImpostorGame';

const ACCENT: Record<string, { border: string; shadow: string; label: string; btn: string }> = {
  lol:       { border: 'border-yellow-600', shadow: 'shadow-yellow-900/20', label: 'text-yellow-500', btn: 'bg-blue-600 hover:bg-blue-500 border-blue-800' },
  clash:     { border: 'border-blue-600',   shadow: 'shadow-blue-900/20',   label: 'text-red-400',    btn: 'bg-red-600 hover:bg-red-500 border-red-800' },
  minecraft: { border: 'border-green-600',  shadow: 'shadow-green-900/20',  label: 'text-green-400',  btn: 'bg-green-600 hover:bg-green-500 border-green-800' },
  custom:    { border: 'border-purple-600', shadow: 'shadow-purple-900/20', label: 'text-purple-400', btn: 'bg-purple-600 hover:bg-purple-500 border-purple-800' },
};

export function FinishedScreen({ game }: { game: ImpostorGame }) {
  const { gameMode, impostorIndices, currentSecretItem, config, resetGame } = game;
  const accent = ACCENT[gameMode] ?? ACCENT.lol;

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-md">
        <h2 className="text-xl text-slate-400 uppercase tracking-widest mb-8">La partida ha terminado</h2>

        <div className={`bg-slate-800 border-2 rounded-xl p-8 shadow-2xl mb-8 relative overflow-hidden ${accent.border} ${accent.shadow}`}>
          <div className="absolute -right-10 -top-10 w-32 h-32 bg-yellow-500/20 rounded-full blur-2xl" />
          <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl" />

          <div className="mb-6">
            <p className={`text-sm uppercase font-bold mb-1 ${accent.label}`}>
              {impostorIndices.length > 1 ? 'Los Impostores eran' : 'El Impostor era'}
            </p>
            <p className="text-4xl font-black text-white">
              {impostorIndices.length > 1
                ? impostorIndices.sort((a, b) => a - b).map((idx, i) => (
                    <span key={idx}>
                      JUGADOR {idx}
                      {i < impostorIndices.length - 1 && <span className="text-2xl text-slate-500 mx-2">&amp;</span>}
                    </span>
                  ))
                : `JUGADOR ${impostorIndices[0]}`}
            </p>
          </div>

          <div className="w-full h-px bg-slate-600 my-6" />

          <div>
            <p className="text-sm text-blue-400 uppercase font-bold mb-1">{config.itemLabel} Correcto</p>
            <p className="text-3xl font-bold text-blue-100">{currentSecretItem}</p>
          </div>
        </div>

        <button
          onClick={resetGame}
          className={`flex items-center justify-center w-full py-4 text-white font-bold uppercase tracking-widest rounded border-b-4 active:border-b-0 active:mt-1 transition-all ${accent.btn}`}
        >
          <RotateCcw className="mr-2" size={20} />
          Jugar Otra Vez
        </button>
      </div>
    </div>
  );
}
