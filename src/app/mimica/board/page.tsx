'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Drama, Dices, Trophy, Timer, CheckCircle2, XCircle, Undo2, Redo2, Shuffle, Swords } from 'lucide-react';
import type { GameState } from '@/lib/mimica/game';
import {
  TEAM_COLORS,
  CATEGORY_STYLES,
  CATEGORIES,
  GRID_SIZE,
  PATH_LENGTH,
  getPath,
  rollDice,
  computeMoveSteps,
} from '@/lib/mimica/game';

const STEP_DELAY = 160;
const HISTORY_LIMIT = 20;

export default function MimicaBoard() {
  const router = useRouter();
  const [state, setState] = useState<GameState | null>(null);
  const [rolling, setRolling] = useState(false);
  const [diceAnim, setDiceAnim] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [history, setHistory] = useState<GameState[]>([]);
  const [future, setFuture] = useState<GameState[]>([]);
  const [ghost, setGhost] = useState<{ teamId: string; pos: number } | null>(null);
  const [trail, setTrail] = useState<number[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem('mimica_game');
    if (!raw) { router.replace('/mimica'); return; }
    setState(JSON.parse(raw));
    const histRaw = localStorage.getItem('mimica_history');
    if (histRaw) setHistory(JSON.parse(histRaw));
    const futRaw = localStorage.getItem('mimica_future');
    if (futRaw) setFuture(JSON.parse(futRaw));
  }, [router]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const path = state ? getPath(state.config.startFrom) : [];
  const currentTeam = state ? state.teams[state.currentTeamIndex] : null;
  const isFrenetico = state?.mode === 'frenetico';
  const targetCategory =
    state && state.targetPosition ? path[state.targetPosition - 1]?.category : null;

  // Route preview: shown right after rolling, before the move is resolved.
  const previewSteps =
    state && currentTeam && state.phase === 'acting' && state.diceResult && !ghost
      ? computeMoveSteps(currentTeam.position, state.diceResult, PATH_LENGTH, isFrenetico)
      : [];
  const previewActive = previewSteps.length > 0;
  const previewStart = currentTeam?.position ?? 0;
  const previewTarget = previewSteps[previewSteps.length - 1] ?? null;
  const previewSet = new Set(previewSteps);

  function pieceSizeClass(count: number) {
    if (count <= 1) return 'w-4 h-4 lg:w-5 lg:h-5';
    if (count === 2) return 'w-3.5 h-3.5 lg:w-4 lg:h-4';
    return 'w-2.5 h-2.5 lg:w-3 lg:h-3';
  }

  function persist(next: GameState) {
    localStorage.setItem('mimica_game', JSON.stringify(next));
    setState(next);
  }

  function clearTimerUI() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTimerRunning(false);
    setRolling(false);
    setDiceAnim(null);
    setTimeLeft(0);
  }

  function pushHistory(snapshot: GameState) {
    const next = [...history, snapshot].slice(-HISTORY_LIMIT);
    setHistory(next);
    localStorage.setItem('mimica_history', JSON.stringify(next));
    if (future.length > 0) {
      setFuture([]);
      localStorage.removeItem('mimica_future');
    }
  }

  function undo() {
    if (history.length === 0 || !state) return;
    const h = [...history];
    const last = h.pop();
    if (!last) return;
    setHistory(h);
    localStorage.setItem('mimica_history', JSON.stringify(h));

    const f = [...future, state].slice(-HISTORY_LIMIT);
    setFuture(f);
    localStorage.setItem('mimica_future', JSON.stringify(f));

    clearTimerUI();
    persist(last);
  }

  function redo() {
    if (future.length === 0 || !state) return;
    const f = [...future];
    const nextState = f.pop();
    if (!nextState) return;
    setFuture(f);
    localStorage.setItem('mimica_future', JSON.stringify(f));

    const h = [...history, state].slice(-HISTORY_LIMIT);
    setHistory(h);
    localStorage.setItem('mimica_history', JSON.stringify(h));

    clearTimerUI();
    persist(nextState);
  }

  const handleRoll = useCallback(() => {
    if (!state || !currentTeam || rolling || ghost || state.phase !== 'rolling') return;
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

        const steps = computeMoveSteps(currentTeam.position, result, PATH_LENGTH, state.mode === 'frenetico');
        const target = steps[steps.length - 1] ?? currentTeam.position;
        const next: GameState = {
          ...state,
          diceResult: result,
          targetPosition: target,
          phase: 'acting',
          cardReplaced: false,
        };
        pushHistory(state);
        persist(next);
        setTimeLeft(state.config.timePerRound);
        setTimerRunning(false);
      }
    }, 80);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, rolling, currentTeam, ghost]);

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

  function swapCard() {
    if (!state) return;
    pushHistory(state);
    persist({ ...state, cardReplaced: true });
  }

  function stealTurn(teamId: string) {
    if (!state) return;
    const idx = state.teams.findIndex((t) => t.id === teamId);
    if (idx === -1) return;
    pushHistory(state);
    clearTimerUI();
    persist({
      ...state,
      currentTeamIndex: idx,
      phase: 'rolling',
      diceResult: null,
      targetPosition: null,
      cardReplaced: false,
    });
  }

  function animateMove(teamId: string, steps: number[], onDone: (finalPos: number) => void) {
    if (steps.length === 0) return;
    let i = 0;
    setTrail([]);
    const stepOnce = () => {
      const pos = steps[i];
      setGhost({ teamId, pos });
      setTrail((prev) => (prev[prev.length - 1] === pos ? prev : [...prev, pos]));
      i++;
      if (i < steps.length) {
        setTimeout(stepOnce, STEP_DELAY);
      } else {
        setTimeout(() => {
          setGhost(null);
          setTrail([]);
          onDone(pos);
        }, 280);
      }
    };
    stepOnce();
  }

  function resolveRound(success: boolean) {
    if (!state || !currentTeam) return;
    clearTimerUI();
    pushHistory(state);

    if (!success) {
      const next: GameState = {
        ...state,
        currentTeamIndex: (state.currentTeamIndex + 1) % state.teams.length,
        phase: 'rolling',
        diceResult: null,
        targetPosition: null,
        cardReplaced: false,
      };
      persist(next);
      return;
    }

    const bounce = state.mode === 'frenetico';
    const steps = computeMoveSteps(currentTeam.position, state.diceResult ?? 0, PATH_LENGTH, bounce);

    animateMove(currentTeam.id, steps, (finalPos) => {
      const teams = state.teams.map((t) => ({ ...t }));
      const team = teams[state.currentTeamIndex];
      team.position = finalPos;

      const isWin = bounce ? finalPos === PATH_LENGTH : finalPos >= PATH_LENGTH;

      if (isWin) {
        persist({ ...state, teams, phase: 'won', winnerId: team.id, targetPosition: null, cardReplaced: false });
        return;
      }

      const sameTeamContinues = bounce; // Frenético: the team keeps playing until it fails
      persist({
        ...state,
        teams,
        currentTeamIndex: sameTeamContinues ? state.currentTeamIndex : (state.currentTeamIndex + 1) % state.teams.length,
        phase: 'rolling',
        diceResult: null,
        targetPosition: null,
        cardReplaced: false,
      });
    });
  }

  function resetGame() {
    localStorage.removeItem('mimica_game');
    localStorage.removeItem('mimica_history');
    localStorage.removeItem('mimica_future');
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
  const otherTeams = state.teams.filter((t) => t.id !== currentTeam?.id);
  const canAct = state.phase === 'acting' && !ghost;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-800 flex-wrap">
        <Drama className="text-orange-400" size={24} />
        <span className="font-bold text-orange-400 text-lg">Mímica</span>
        {isFrenetico && (
          <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-orange-400 bg-orange-900/40 border border-orange-700/40 rounded-full px-2 py-0.5">
            <Swords size={11} /> Frenético
          </span>
        )}
        <button
          onClick={undo}
          disabled={history.length === 0}
          title="Deshacer última jugada"
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:text-gray-400 border border-gray-700 hover:border-gray-600 rounded-lg px-2.5 py-1.5 transition-colors"
        >
          <Undo2 size={14} /> Deshacer
        </button>
        <button
          onClick={redo}
          disabled={future.length === 0}
          title="Rehacer"
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:text-gray-400 border border-gray-700 hover:border-gray-600 rounded-lg px-2.5 py-1.5 transition-colors"
        >
          <Redo2 size={14} /> Rehacer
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

      <div className="flex flex-col lg:flex-row flex-1 lg:overflow-hidden">
        {/* Board */}
        <div className="flex-1 overflow-auto p-3 lg:p-8 flex flex-col items-center justify-center gap-4">
          <div
            className="grid gap-0.5 lg:gap-1 mx-auto w-full max-w-[520px] lg:max-w-[820px]"
            style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: GRID_SIZE }, (_, row) =>
              Array.from({ length: GRID_SIZE }, (_, col) => {
                const key = `${row}-${col}`;
                const cell = cellMap.get(key);
                if (!cell) {
                  return <div key={key} className="bg-gray-900 rounded-sm aspect-square" />;
                }
                const style = CATEGORY_STYLES[cell.category as keyof typeof CATEGORY_STYLES];
                const teamsHere = state.teams.filter(
                  (t) => t.position === cell.squareIndex && t.id !== ghost?.teamId
                );
                const isEndpoint = cell.squareIndex === 1 || cell.squareIndex === PATH_LENGTH;
                const isGhostHere = ghost?.pos === cell.squareIndex;
                const isTrailHere = !isGhostHere && trail.includes(cell.squareIndex);

                const isPreviewStart = previewActive && cell.squareIndex === previewStart;
                const isPreviewTarget = previewActive && cell.squareIndex === previewTarget;
                const isPreviewRoute = previewActive && !isPreviewStart && !isPreviewTarget && previewSet.has(cell.squareIndex);
                const isDimmed = previewActive && !isPreviewStart && !isPreviewTarget && !isPreviewRoute;

                return (
                  <div
                    key={key}
                    className={`relative ${style.bg} rounded-sm aspect-square flex items-center justify-center border transition-all duration-300 ${
                      isPreviewTarget
                        ? 'border-white ring-2 ring-white scale-110 z-10'
                        : isPreviewStart
                          ? 'border-white ring-2 ring-cyan-300 z-10'
                          : isEndpoint
                            ? 'border-white/60'
                            : 'border-black/20'
                    } ${isDimmed ? 'brightness-[0.35] saturate-50' : ''}`}
                    title={`Casilla ${cell.squareIndex}`}
                  >
                    {isPreviewRoute && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-white/80" />
                      </div>
                    )}
                    {isTrailHere && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-white/70 animate-pulse" />
                      </div>
                    )}
                    {isGhostHere && ghost && (
                      <div
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <div
                          className="w-5 h-5 lg:w-6 lg:h-6 rounded-full border-2 border-white shadow-lg scale-125 transition-transform"
                          style={{ backgroundColor: TEAM_COLORS[state.teams.find((t) => t.id === ghost.teamId)?.colorKey ?? 'red'].piece }}
                        />
                      </div>
                    )}
                    {teamsHere.length > 0 && (
                      <div className="absolute inset-0 flex items-center justify-center gap-0.5 flex-wrap p-0.5">
                        {teamsHere.map((t) => (
                          <div
                            key={t.id}
                            className={`${pieceSizeClass(teamsHere.length)} rounded-full border border-white shadow`}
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

          {/* Color legend */}
          <div className="w-full max-w-[520px] lg:max-w-[820px] grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
            {CATEGORIES.map((category) => {
              const style = CATEGORY_STYLES[category];
              return (
                <div key={category} className="flex items-center gap-2 bg-gray-900/60 rounded-lg px-2.5 py-1.5">
                  <span className={`w-3.5 h-3.5 rounded-sm shrink-0 ${style.bg}`} />
                  <span className="font-semibold text-gray-200 shrink-0">{style.label}:</span>
                  <span className="text-gray-500 truncate">{style.description}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar on desktop / footer on mobile: turn + dice + acting controls */}
        <div className="lg:w-96 lg:shrink-0 border-t lg:border-t-0 lg:border-l border-gray-800 p-4 lg:p-6 space-y-4 lg:overflow-y-auto">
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
              disabled={rolling || !!ghost}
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
                <span className={`${CATEGORY_STYLES[targetCategory].text} font-bold text-xl`}>{CATEGORY_STYLES[targetCategory].label}</span>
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
                      disabled={!canAct}
                      className="bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                      <CheckCircle2 size={20} /> Adivinaron
                    </button>
                    <button
                      onClick={() => resolveRound(false)}
                      disabled={!canAct}
                      className="bg-red-800 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                      <XCircle size={20} /> No
                    </button>
                  </div>
                </>
              )}

              {isFrenetico && (
                <div className="pt-2 border-t border-gray-800 space-y-2">
                  <button
                    onClick={swapCard}
                    disabled={state.cardReplaced || !canAct}
                    className="w-full flex items-center justify-center gap-2 text-sm font-medium bg-gray-800 hover:bg-gray-700 disabled:opacity-40 border border-gray-700 text-gray-200 py-2.5 rounded-xl transition-colors"
                  >
                    <Shuffle size={16} /> Cambiar carta
                  </button>

                  {state.cardReplaced && (
                    <div className="space-y-1.5">
                      <p className="text-xs text-gray-500">
                        Carta cambiada — si otro equipo la adivina, puede robar el turno:
                      </p>
                      <div className="grid grid-cols-1 gap-1.5">
                        {otherTeams.map((team) => (
                          <button
                            key={team.id}
                            onClick={() => stealTurn(team.id)}
                            disabled={!canAct}
                            className={`flex items-center justify-center gap-2 text-sm font-medium py-2 rounded-xl border disabled:opacity-40 transition-colors ${TEAM_COLORS[team.colorKey].bg} ${TEAM_COLORS[team.colorKey].border} text-white`}
                          >
                            {team.name} robó el turno
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
