'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { RoundInfo, RoundResult } from '@/lib/mimica/game';
import { CATEGORY_STYLES, TEAM_COLORS } from '@/lib/mimica/game';
import type { GameState } from '@/lib/mimica/game';
import { CheckCircle2, XCircle, Timer } from 'lucide-react';

export default function MimicaCards() {
  const router = useRouter();
  const [round, setRound] = useState<RoundInfo | null>(null);
  const [teamName, setTeamName] = useState('');
  const [teamColor, setTeamColor] = useState<string>('text-orange-400');
  const [timeLeft, setTimeLeft] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const roundRaw = localStorage.getItem('mimica_round');
    const gameRaw = localStorage.getItem('mimica_game');
    if (!roundRaw || !gameRaw) { router.replace('/mimica/board'); return; }

    const r: RoundInfo = JSON.parse(roundRaw);
    const g: GameState = JSON.parse(gameRaw);
    setRound(r);
    setTimeLeft(r.timeLimit);

    const team = g.teams.find((t) => t.id === r.teamId);
    if (team) {
      setTeamName(team.name);
      setTeamColor(TEAM_COLORS[team.colorKey].text);
    }
  }, [router]);

  function startTimer() {
    if (!round) return;
    setPhase('playing');
    setTimeLeft(round.timeLimit);

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          setPhase('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  function finish(success: boolean) {
    if (intervalRef.current) clearInterval(intervalRef.current);
    const result: RoundResult = { success };
    localStorage.setItem('mimica_result', JSON.stringify(result));
    router.push('/mimica/board');
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  if (!round) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

  const catStyle = CATEGORY_STYLES[round.category];
  const timePercent = round ? (timeLeft / round.timeLimit) * 100 : 0;
  const timeColor = timePercent > 50 ? 'bg-green-500' : timePercent > 25 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6 gap-8">

      {/* Team indicator */}
      <div className="text-center">
        <p className="text-gray-400 text-sm">Le toca a</p>
        <p className={`text-2xl font-bold ${teamColor}`}>{teamName}</p>
      </div>

      {/* Category card */}
      <div className={`w-full max-w-sm ${catStyle.bg} rounded-3xl p-8 text-center shadow-2xl`}>
        <div className="text-6xl mb-4">{catStyle.emoji}</div>
        <p className="text-white/80 text-sm uppercase tracking-widest font-semibold mb-2">{catStyle.label}</p>
        {round.word ? (
          <p className="text-white text-3xl font-black leading-tight">{round.word}</p>
        ) : (
          <p className="text-white/60 text-lg italic">
            (Sin palabras cargadas — actúa algo de "{catStyle.label}")
          </p>
        )}
      </div>

      {/* Timer bar */}
      {phase !== 'ready' && (
        <div className="w-full max-w-sm space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1.5 text-gray-400">
              <Timer size={16} />
              <span>Tiempo</span>
            </div>
            <span className={`font-mono font-bold text-xl ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
              {timeLeft}s
            </span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all ${timeColor}`}
              style={{ width: `${timePercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="w-full max-w-sm space-y-3">
        {phase === 'ready' && (
          <button
            onClick={startTimer}
            className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 rounded-xl text-lg transition-colors"
          >
            ¡Empezar!
          </button>
        )}

        {(phase === 'playing' || phase === 'done') && (
          <>
            <button
              onClick={() => finish(true)}
              className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 text-lg transition-colors"
            >
              <CheckCircle2 size={24} />
              ¡Adivinaron!
            </button>
            <button
              onClick={() => finish(false)}
              className="w-full bg-red-800 hover:bg-red-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 text-lg transition-colors"
            >
              <XCircle size={24} />
              No adivinaron
            </button>
          </>
        )}

        {phase === 'done' && timeLeft === 0 && (
          <p className="text-center text-red-400 font-semibold text-sm">¡Tiempo agotado!</p>
        )}
      </div>
    </div>
  );
}
