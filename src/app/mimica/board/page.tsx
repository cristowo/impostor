'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Drama, Dices, Trophy, Timer, CheckCircle2, XCircle, Undo2 } from 'lucide-react';
import type { GameState } from '@/lib/mimica/game';
import {
  TEAM_COLORS,
  CATEGORY_STYLES,
  GRID_SIZE,
  PATH_LENGTH,
  getPath,
  rollDice,
} from '@/lib/mimica/game';

export default function MimicaBoard() {
  const router = useRouter();
  const [state, setState] = useState<GameState | null>(null);
  const [rolling, setRolling] = useState(false);
  const [diceAnim, setDiceAnim] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [history, setHistory] = useState<GameState[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem('mimica_game');
    if (!raw) { router.replace('/mimica'); return; }
    setState(JSON.parse(raw));
    const histRaw = localStorage.getItem('mimica_history');
    if (histRaw) setHistory(JSON.parse(histRaw));
  }, [router]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const path = state ? getPath(state.config.startFrom) : [];
  const currentTeam = state ? state.teams[state.currentTeamIndex] : null;
  const targetCategory =
    state && state.targetPosition ? path[state.targetPosition - 1]?.category : null;

  function persist(next: GameState) {
    localStorage.setItem('mimica_game', JSON.stringify(next));
    setState(next);
  }

  function pushHistory(snapshot: GameState) {
    const next = [...history, snapshot].slice(-20);
    setHistory(next);
    localStorage.setItem('mimica_history', JSON.stringify(next));
  }

  function undo() {
    if (history.length === 0) return;
    const next = [...history];
    const last = next.pop();
    if (!last) return;
    setHistory(next);
    localStorage.setItem('mimica_history', JSON.stringify(next));

    if (intervalRef.current) clearInterval(intervalRef.current);
    setTimerRunning(false);
    setRolling(false);
    setDiceAnim(null);
    setTimeLeft(0);
    persist(last);
  }

  const handleRoll = useCallback(() => {
    if (!state || !currentTeam || rolling || state.phase !== 'rolling') return;
    setRolling(true);

    let count = 0;
    const interval = setInterval(() => {
      setDiceAnim(Math.floor(Math.random() * 6) + 1);
      count++;
      if (count >= 10) {
        clearInterval(interval);
        const result = rollDice();
        setDiceAnim(result);
        setRolling(false);

        const target = Math.min(currentTeam.position + result, PATH_LENGTH);
        const next: GameState = {
          ...state,
          diceResult: result,
          targetPosition: target,
          phase: 'acting',
        };
        pushHistory(state);
        persist(next);
        setTimeLeft(state.config.timePerRound);
        setTimerRunning(false);
      }
    }, 80);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, rolling, currentTeam]);

  function startTimer() {
    if (!state) return;
    setTimerRunning(true);
    setTimeLeft(state.config.timePerRound);
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  function resolveRound(success: boolean) {
    if (!state || !currentTeam) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTimerRunning(false);
    pushHistory(state);

    const teams = state.teams.map((t) => ({ ...t }));
    const team = teams[state.currentTeamIndex];

    if (success && state.targetPosition) {
      team.position = state.targetPosition;
    }

    if (success && team.position >= PATH_LENGTH) {
      persist({ ...state, teams, phase: 'won', winnerId: team.id, targetPosition: null });
      return;
    }

    const next: GameState = {
      ...state,
      teams,
      currentTeamIndex: (state.currentTeamIndex + 1) % state.teams.length,
      phase: 'rolling',
      diceResult: null,
      targetPosition: null,
    };
    persist(next);
  }

  function resetGame() {
    localStorage.removeItem('mimica_game');
    localStorage.removeItem('mimica_history');
    router.replace('/mimica');
  }

  if (!state) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

  if (state.phase === 'won') {
    const winner = state.teams.find((t) => t.id === state.winnerId);
    const colors = winner ? TEAM_COLORS[winner.colorKey] : null;
    return (
      <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6 gap-8">
        <Trophy size={80} className="text-amber-400" />
        <div className="text-center">
          <p className="text-gray-400 text-lg mb-2">¡Ganador!</p>
          <h1 className={`text-5xl font-black ${colors?.text ?? 'text-white'}`}>{winner?.name}</h1>
        </div>
        <button
          onClick={resetGame}
          className="bg-orange-600 hover:bg-orange-500 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors"
        >
          Jugar otra vez
        </button>
      </div>
    );
  }

  const diceDisplay = diceAnim ?? state.diceResult;
  const DICE_FACES = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  const cellMap = new Map<string, { category: string; squareIndex: number }>();
  path.forEach((cell, i) => {
    cellMap.set(`${cell.row}-${cell.col}`, { category: cell.category, squareIndex: i + 1 });
  });

  const timePercent = state.config.timePerRound ? (timeLeft / state.config.timePerRound) * 100 : 0;
  const timeColor = timePercent > 50 ? 'bg-green-500' : timePercent > 25 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-800 flex-wrap">
        <Drama className="text-orange-400" size={24} />
        <span className="font-bold text-orange-400 text-lg">Mímica</span>
        <button
          onClick={undo}
          disabled={history.length === 0}
          title="Deshacer última jugada"
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:text-gray-400 border border-gray-700 hover:border-gray-600 rounded-lg px-2.5 py-1.5 transition-colors"
        >
          <Undo2 size={14} /> Deshacer
        </button>
        <div className="ml-auto flex gap-2 flex-wrap">
          {state.teams.map((team) => {
            const colors = TEAM_COLORS[team.colorKey];
            return (
              <div
                key={team.id}
                className={`flex flex-col items-center px-3 py-1 rounded-lg border ${
                  team.id === currentTeam?.id ? `${colors.bg} ${colors.border}` : 'bg-gray-800 border-gray-700'
                }`}
              >
                <span className="text-xs font-bold truncate max-w-[60px]">{team.name}</span>
                <span className="text-xs text-gray-300">{team.position}/{PATH_LENGTH}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-auto p-3">
        <div
          className="grid gap-0.5 mx-auto"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`, maxWidth: '520px' }}
        >
          {Array.from({ length: GRID_SIZE }, (_, row) =>
            Array.from({ length: GRID_SIZE }, (_, col) => {
              const key = `${row}-${col}`;
              const cell = cellMap.get(key);
              if (!cell) {
                return <div key={key} className="bg-gray-900 rounded-sm aspect-square" />;
              }
              const style = CATEGORY_STYLES[cell.category as keyof typeof CATEGORY_STYLES];
              const teamsHere = state.teams.filter((t) => t.position === cell.squareIndex);
              const isEndpoint = cell.squareIndex === 1 || cell.squareIndex === PATH_LENGTH;

              return (
                <div
                  key={key}
                  className={`relative ${style.bg} rounded-sm aspect-square flex items-center justify-center border ${
                    isEndpoint ? 'border-white/60' : 'border-black/20'
                  }`}
                  title={`Casilla ${cell.squareIndex}`}
                >
                  {teamsHere.length > 0 && (
                    <div className="absolute inset-0 flex items-center justify-center gap-0.5 flex-wrap p-0.5">
                      {teamsHere.map((t) => (
                        <div
                          key={t.id}
                          className="w-2.5 h-2.5 rounded-full border border-white shadow"
                          style={{ backgroundColor: TEAM_COLORS[t.colorKey].piece }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer: turn + dice + acting controls */}
      <div className="border-t border-gray-800 p-4 space-y-4">
        {currentTeam && (
          <div className="flex items-center gap-4">
            <div
              className="w-4 h-4 rounded-full border-2 border-white shrink-0"
              style={{ backgroundColor: TEAM_COLORS[currentTeam.colorKey].piece }}
            />
            <div>
              <p className="text-xs text-gray-400">Turno de</p>
              <p className={`font-bold text-lg ${TEAM_COLORS[currentTeam.colorKey].text}`}>{currentTeam.name}</p>
            </div>
            <div className="ml-auto text-5xl select-none">
              {diceDisplay ? DICE_FACES[diceDisplay] : '🎲'}
            </div>
          </div>
        )}

        {state.phase === 'rolling' && (
          <button
            onClick={handleRoll}
            disabled={rolling}
            className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 transition-colors text-lg"
          >
            <Dices size={24} />
            {rolling ? 'Tirando...' : 'Tirar dado'}
          </button>
        )}

        {state.phase === 'acting' && targetCategory && (
          <div className="space-y-3">
            <div className={`${CATEGORY_STYLES[targetCategory].bg} rounded-xl p-4 flex items-center justify-center gap-3`}>
              <span className="text-3xl">{CATEGORY_STYLES[targetCategory].emoji}</span>
              <span className="text-white font-bold text-xl">{CATEGORY_STYLES[targetCategory].label}</span>
            </div>

            {!timerRunning && timeLeft === state.config.timePerRound && (
              <button
                onClick={startTimer}
                className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3.5 rounded-xl transition-colors"
              >
                ¡Empezar!
              </button>
            )}

            {(timerRunning || timeLeft < state.config.timePerRound) && (
              <>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <Timer size={16} /> <span>Tiempo</span>
                    </div>
                    <span className={`font-mono font-bold text-xl ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
                      {timeLeft}s
                    </span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-2.5">
                    <div className={`h-2.5 rounded-full transition-all ${timeColor}`} style={{ width: `${timePercent}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => resolveRound(true)}
                    className="bg-green-600 hover:bg-green-500 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
                  >
                    <CheckCircle2 size={20} /> Adivinaron
                  </button>
                  <button
                    onClick={() => resolveRound(false)}
                    className="bg-red-800 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
                  >
                    <XCircle size={20} /> No
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
