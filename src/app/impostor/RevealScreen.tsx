'use client';

import { Eye, EyeOff, ShieldAlert, Sword, Castle, Lock, Crown } from 'lucide-react';
import type { ImpostorGame } from './hooks/useImpostorGame';

const REVEAL_BTN: Record<string, string> = {
  lol:       'from-yellow-600 to-yellow-500 border-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.3)]',
  clash:     'from-blue-600 to-blue-500 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.3)]',
  minecraft: 'from-green-600 to-green-500 border-green-400 shadow-[0_0_20px_rgba(34,197,94,0.3)]',
  custom:    'from-purple-600 to-purple-500 border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.3)]',
};

function ModeIcon({ gameMode, size }: { gameMode: string; size: number }) {
  if (gameMode === 'lol') return <Sword size={size} className="text-blue-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)]" />;
  if (gameMode === 'clash') return <Castle size={size} className="text-blue-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)]" />;
  if (gameMode === 'minecraft') return <Lock size={size} className="text-green-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />;
  return <Crown size={size} className="text-purple-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" />;
}

export function RevealScreen({ game }: { game: ImpostorGame }) {
  const {
    currentPlayer, playerCount, impostorIndices, currentSecretItem,
    isRevealing, setIsRevealing, gameMode, hintsEnabled, impostorHints,
    config, nextPlayer,
  } = game;

  const isImpostor = impostorIndices.includes(currentPlayer);
  const revealBtnStyle = REVEAL_BTN[gameMode] ?? REVEAL_BTN.lol;

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
      <div className={`absolute inset-0 opacity-20 pointer-events-none ${isRevealing ? (isImpostor ? 'bg-red-900' : 'bg-blue-900') : 'bg-slate-900'}`} />

      <div className="w-full max-w-md z-10 flex flex-col h-full justify-between py-10">
        <div className="text-center">
          <h2 className="text-xl text-slate-400 uppercase tracking-widest mb-2">Identidad Secreta</h2>
          <div className="h-1 w-20 bg-slate-700 mx-auto rounded-full" />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center">
          {!isRevealing ? (
            <div className="text-center animate-pulse">
              <EyeOff size={80} className="text-slate-600 mx-auto mb-6" />
              <p className="text-slate-400 text-lg font-medium">La identidad está oculta</p>
              <p className="text-slate-500 text-sm mt-2">Toca el botón para revelar</p>
            </div>
          ) : (
            <div className="text-center animate-in zoom-in duration-200">
              {isImpostor ? (
                <>
                  <ShieldAlert size={100} className="text-red-500 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
                  <h2 className="text-2xl text-red-300 uppercase tracking-wide mb-2">Tu rol es</h2>
                  <h1 className="text-5xl font-black text-red-500 tracking-tight drop-shadow-lg">IMPOSTOR</h1>
                  <p className="mt-6 text-red-200/80 bg-red-900/30 p-4 rounded-lg border border-red-900/50">
                    No sabes {gameMode === 'lol' ? 'el campeón' : gameMode === 'clash' ? 'la carta' : 'el elemento'}.<br />Finge que sí.
                  </p>
                  {hintsEnabled && impostorHints[currentPlayer] && (
                    <div className="mt-4 bg-red-900/20 p-4 rounded-lg border border-red-700/50">
                      <p className="text-xs text-red-300 uppercase tracking-wide mb-2">Tu pista</p>
                      <div className="bg-red-900/30 px-3 py-2 rounded border border-red-800/50 inline-block">
                        <span className="text-red-200 font-bold capitalize">{impostorHints[currentPlayer].category}:</span>
                        <span className="text-red-100 ml-2">{impostorHints[currentPlayer].hint}</span>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <ModeIcon gameMode={gameMode} size={100} />
                  <h2 className="text-2xl text-blue-300 uppercase tracking-wide mb-2">{config.itemLabel} Secreto</h2>
                  <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-200 to-blue-500 tracking-tight drop-shadow-lg">
                    {currentSecretItem}
                  </h1>
                  <p className="mt-6 text-blue-200/80 bg-blue-900/30 p-4 rounded-lg border border-blue-900/50">
                    Encuentra al impostor.<br />Disimula tu información.
                  </p>
                </>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4 w-full">
          <button
            onClick={() => setIsRevealing(!isRevealing)}
            className={`w-full py-6 rounded-xl border-2 font-bold text-xl tracking-widest select-none flex items-center justify-center gap-3 outline-none ring-0 focus:ring-0 transition-all transform active:scale-95
              ${isRevealing
                ? 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700'
                : `bg-gradient-to-r ${revealBtnStyle} text-white hover:brightness-110`
              }`}
          >
            {isRevealing ? <><EyeOff size={24} /> OCULTAR ROL</> : <><Eye size={24} /> MOSTRAR ROL</>}
          </button>

          <button
            onClick={nextPlayer}
            disabled={isRevealing}
            className={`w-full py-4 font-semibold uppercase tracking-wider rounded-lg border transition-colors
              ${isRevealing
                ? 'bg-slate-900 text-slate-700 border-slate-800 cursor-not-allowed'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
          >
            {currentPlayer >= playerCount ? 'Empezar Partida' : 'Siguiente Jugador'}
          </button>
        </div>
      </div>
    </div>
  );
}
