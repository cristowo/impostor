'use client';

import { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react';

type Props = {
  currentPattern: string;
  timeLeft: number;
  totalTime: number;
  players: { id: string; name: string; score: number }[];
  chat: { id: string; type: 'correct' | 'incorrect' | 'system'; playerName: string; text: string; points?: number }[];
  drawerName: string;
  hasGuessedCorrectly: boolean;
  onGuess: (guess: string) => Promise<void>;
  roundNumber: number;
  totalRounds: number;
};

function timerColor(timeLeft: number, totalTime: number): string {
  const pct = timeLeft / totalTime;
  if (pct > 0.5) return 'text-green-400';
  if (pct > 0.25) return 'text-yellow-400';
  return 'text-red-400';
}

function renderPattern(pattern: string | undefined) {
  if (!pattern) return <span className="text-gray-600">...</span>;
  return pattern.split('').map((ch, i) => {
    if (ch === '_') {
      return (
        <span key={i} className="text-gray-600 inline-block mx-px">_</span>
      );
    }
    if (ch === ' ') {
      return <span key={i} className="inline-block mx-1">&nbsp;</span>;
    }
    return (
      <span key={i} className="text-purple-400 inline-block mx-px">{ch}</span>
    );
  });
}

export default function GuesserView({
  currentPattern, timeLeft, totalTime, players, chat,
  drawerName, hasGuessedCorrectly, onGuess, roundNumber, totalRounds,
}: Props) {
  const [guess, setGuess] = useState('');
  const [guessLoading, setGuessLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat]);

  async function handleSubmit() {
    const trimmed = guess.trim();
    if (!trimmed || hasGuessedCorrectly || guessLoading) return;
    setGuessLoading(true);
    setGuess('');
    try {
      await onGuess(trimmed);
    } finally {
      setGuessLoading(false);
    }
  }

  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const colorClass = timerColor(timeLeft, totalTime);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col p-4 max-w-sm mx-auto">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-1 pt-2">
        <span className="text-sm text-gray-400 font-medium">Ronda {roundNumber} / {totalRounds}</span>
        <span className={`text-2xl font-bold tabular-nums ${colorClass}`}>
          {timeLeft}s
        </span>
      </div>

      {/* Drawer subtitle */}
      <p className="text-gray-500 text-xs mb-4">
        Dibujando: <span className="text-gray-300 font-medium">{drawerName}</span>
      </p>

      {/* Pattern display */}
      <div className="bg-gray-900 rounded-2xl p-6 text-center mb-4 min-h-[96px] flex items-center justify-center">
        <p className="font-mono text-3xl leading-loose tracking-widest break-all select-none">
          {renderPattern(currentPattern)}
        </p>
      </div>

      {/* Chat area */}
      <div className="bg-gray-900 rounded-xl p-3 mb-4 overflow-y-auto flex-1 max-h-52">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Chat</p>
        {chat.length === 0 && (
          <p className="text-gray-600 text-sm text-center py-2">Sé el primero en adivinar</p>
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

      {/* Guess input or guessed message */}
      {hasGuessedCorrectly ? (
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3 text-center mb-4">
          <p className="text-green-400 font-semibold">¡Adivinaste!</p>
          <p className="text-green-500/70 text-xs mt-0.5">Esperando a los demás...</p>
        </div>
      ) : (
        <div className="flex gap-2 mb-4">
          <input
            ref={inputRef}
            className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
            placeholder="Escribe tu respuesta..."
            value={guess}
            onChange={e => setGuess(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            maxLength={50}
            disabled={timeLeft === 0 || guessLoading}
          />
          <button
            onClick={handleSubmit}
            disabled={!guess.trim() || timeLeft === 0 || guessLoading}
            className="bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-3 rounded-xl transition-colors flex items-center justify-center flex-shrink-0 w-14"
          >
            {guessLoading
              ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <Send size={18} />}
          </button>
        </div>
      )}

      {/* Scores */}
      <div className="bg-gray-900 rounded-xl p-3">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Puntuaciones</p>
        <div className="space-y-1">
          {sortedPlayers.map((p, i) => (
            <div key={p.id} className="flex items-center gap-2 py-0.5">
              <span className="text-xs text-gray-600 w-4 text-center">{i + 1}</span>
              <span className="flex-1 text-xs text-gray-300 truncate">{p.name}</span>
              <span className="text-purple-400 text-xs font-medium">{p.score} pts</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
