'use client';

import { useEffect, useRef } from 'react';
import { SkipForward } from 'lucide-react';

type Props = {
  word: string;
  timeLeft: number;
  totalTime: number;
  currentPattern: string;
  players: { id: string; name: string; score: number }[];
  chat: { id: string; type: 'correct' | 'incorrect' | 'system'; playerName: string; text: string; points?: number }[];
  roundNumber: number;
  totalRounds: number;
  onSkip: () => void;
  skipPending?: boolean;
  onEndGame?: () => void;
  endGamePending?: boolean;
  playerId: string;
};

function timerColor(timeLeft: number, totalTime: number): string {
  const pct = timeLeft / totalTime;
  if (pct > 0.5) return 'text-green-400';
  if (pct > 0.25) return 'text-yellow-400';
  return 'text-red-400';
}

export default function DrawerView({
  word, timeLeft, totalTime, currentPattern,
  players, chat, roundNumber, totalRounds,
  onSkip, skipPending, onEndGame, endGamePending, playerId,
}: Props) {
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat]);

  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const colorClass = timerColor(timeLeft, totalTime);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col p-4 max-w-sm mx-auto">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-4 pt-2">
        <span className="text-sm text-gray-400 font-medium">Ronda {roundNumber} / {totalRounds}</span>
        <span className={`text-2xl font-bold tabular-nums ${colorClass}`}>
          {timeLeft}s
        </span>
      </div>

      {/* Word display */}
      <div className="bg-gray-900 rounded-2xl p-6 text-center mb-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Tu palabra</p>
        <p className="text-4xl font-bold text-purple-400 break-all leading-tight">
          {word || '...'}
        </p>
      </div>

      {/* Pattern preview */}
      <div className="bg-gray-900 rounded-xl px-4 py-3 mb-4">
        <p className="text-xs text-gray-500 mb-1">Los demás ven:</p>
        <p className="font-mono text-gray-300 text-lg tracking-widest">{currentPattern}</p>
      </div>

      {/* Chat area */}
      <div className="bg-gray-900 rounded-xl p-3 mb-4 flex-1 overflow-y-auto max-h-48">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Intentos</p>
        {chat.length === 0 && (
          <p className="text-gray-600 text-sm text-center py-2">Esperando intentos...</p>
        )}
        <div className="space-y-1">
          {chat.map(msg => (
            <div key={msg.id}>
              {msg.type === 'correct' && (
                <p className="text-green-400 text-sm font-medium">
                  ✓ {msg.playerName} adivinó!
                  {msg.points !== undefined && (
                    <span className="text-green-300 text-xs ml-1">+{msg.points} pts</span>
                  )}
                </p>
              )}
              {msg.type === 'incorrect' && (
                <p className="text-gray-400 text-sm">
                  <span className="text-gray-500">{msg.playerName}:</span> {msg.text}
                </p>
              )}
              {msg.type === 'system' && (
                <p className="text-gray-500 text-sm italic">{msg.text}</p>
              )}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Scores */}
      <div className="bg-gray-900 rounded-xl p-3 mb-4">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Puntuaciones</p>
        <div className="space-y-1">
          {sortedPlayers.map((p, i) => (
            <div key={p.id} className="flex items-center gap-2 py-0.5">
              <span className="text-xs text-gray-600 w-4 text-center">{i + 1}</span>
              <span className={`flex-1 text-xs ${p.id === playerId ? 'text-white font-semibold' : 'text-gray-300'}`}>
                {p.name}
                {p.id === playerId && <span className="text-purple-400 ml-1">(tú)</span>}
              </span>
              <span className="text-purple-400 text-xs font-medium">{p.score} pts</span>
            </div>
          ))}
        </div>
      </div>

      {/* Skip / Time up */}
      {timeLeft === 0 ? (
        <div className="text-center space-y-3">
          <p className="text-red-400 font-semibold">Tiempo agotado</p>
          <button
            onClick={onSkip}
            disabled={skipPending}
            className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            {skipPending
              ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Cargando...</span></>
              : <><SkipForward size={18} /><span>Siguiente ronda</span></>}
          </button>
        </div>
      ) : (
        <button
          onClick={onSkip}
          disabled={skipPending}
          className="text-gray-500 text-xs text-center py-2 hover:text-gray-400 disabled:opacity-40 transition-colors w-full flex items-center justify-center gap-1.5"
        >
          {skipPending
            ? <><div className="w-3 h-3 border border-gray-500 border-t-transparent rounded-full animate-spin" /><span>Saltando...</span></>
            : 'Saltar ronda'}
        </button>
      )}

      {onEndGame && (
        <button
          onClick={onEndGame}
          disabled={endGamePending}
          className="text-red-800 text-xs text-center py-1 hover:text-red-500 disabled:opacity-40 transition-colors w-full flex items-center justify-center gap-1.5"
        >
          {endGamePending
            ? <><div className="w-3 h-3 border border-red-900 border-t-transparent rounded-full animate-spin" /><span>Terminando...</span></>
            : 'Terminar juego'}
        </button>
      )}
    </div>
  );
}
