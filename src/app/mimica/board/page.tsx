'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Drama, Dices, Trophy, Timer, CheckCircle2, XCircle, Undo2, Redo2, Swords, Sun, Moon, Layers, RotateCcw } from 'lucide-react';
import type { GameState, BoardTheme } from '@/lib/mimica/game';
import {
  TEAM_COLORS,
  CATEGORY_STYLES,
  CATEGORIES,
  BOARD_THEMES,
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
  const [theme, setTheme] = useState<BoardTheme>('dark');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem('mimica_game');
    if (!raw) { router.replace('/mimica'); return; }
    setState(JSON.parse(raw));
    const histRaw = localStorage.getItem('mimica_history');
    if (histRaw) setHistory(JSON.parse(histRaw));
    const futRaw = localStorage.getItem('mimica_future');
    if (futRaw) setFuture(JSON.parse(futRaw));
    const themeRaw = localStorage.getItem('mimica_board_theme');
    if (themeRaw === 'light' || themeRaw === 'dark' || themeRaw === 'card') setTheme(themeRaw);
  }, [router]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const THEME_ORDER: BoardTheme[] = ['dark', 'light', 'card'];
  function toggleTheme() {
    setTheme((prev) => {
      const next = THEME_ORDER[(THEME_ORDER.indexOf(prev) + 1) % THEME_ORDER.length];
      localStorage.setItem('mimica_board_theme', next);
      return next;
    });
  }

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
    if (intervalRef.current) clearInterval(intervalRef.current);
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
        persist({ ...state, teams, phase: 'won', winnerId: team.id, targetPosition: null });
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

  const t = BOARD_THEMES[theme];

  if (state.phase === 'won') {
    const winner = state.teams.find((team) => team.id === state.winnerId);
    const colors = winner ? TEAM_COLORS[winner.colorKey] : null;
    return (
      <div className={`min-h-screen ${t.page} ${t.text} flex flex-col items-center justify-center p-6 gap-8`}>
        <Trophy size={80} className="text-amber-400" />
        <div className="text-center">
          <p className={`${t.textMuted} text-lg mb-2`}>¡Ganador!</p>
          <h1 className={`text-5xl font-black ${colors?.text ?? t.text}`}>{winner?.name}</h1>
        </div>
        <button
          type="button"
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
  const canAct = state.phase === 'acting' && !ghost;

  return (
    <div className={`min-h-screen ${t.page} ${t.text} flex flex-col`}>
      {/* Header */}
      <div className={`flex items-center gap-3 p-4 border-b ${t.border} flex-wrap`}>
        <Drama className="text-orange-400" size={24} />
        <span className="font-bold text-orange-400 text-lg">Mímica</span>
        {isFrenetico && (
          <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-orange-400 bg-orange-900/40 border border-orange-700/40 rounded-full px-2 py-0.5">
            <Swords size={11} /> Frenético
          </span>
        )}
        <button
          type="button"
          onClick={undo}
          disabled={history.length === 0}
          title="Deshacer última jugada"
          className={`flex items-center gap-1.5 text-xs disabled:opacity-30 border rounded-lg px-2.5 py-1.5 transition-colors ${t.btnGhost}`}
        >
          <Undo2 size={14} /> Deshacer
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={future.length === 0}
          title="Rehacer"
          className={`flex items-center gap-1.5 text-xs disabled:opacity-30 border rounded-lg px-2.5 py-1.5 transition-colors ${t.btnGhost}`}
        >
          <Redo2 size={14} /> Rehacer
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          title="Cambiar tema del tablero"
          className={`flex items-center justify-center border rounded-lg p-1.5 transition-colors ${t.btnGhost}`}
        >
          {theme === 'dark' ? <Moon size={14} /> : theme === 'light' ? <Sun size={14} /> : <Layers size={14} />}
        </button>
        <div className="ml-auto flex gap-2 flex-wrap">
          {state.teams.map((team) => {
            const colors = TEAM_COLORS[team.colorKey];
            return (
              <div
                key={team.id}
                className={`flex flex-col items-center px-3 py-1 rounded-lg border ${
                  team.id === currentTeam?.id ? `${colors.bg} ${colors.border} text-white` : t.chip
                }`}
              >
                <span className="text-xs font-bold truncate max-w-[60px]">{team.name}</span>
                <span className="text-xs opacity-80">{team.position}/{PATH_LENGTH}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row max-lg:landscape:flex-row flex-1 lg:overflow-hidden max-lg:landscape:overflow-hidden">
        {/* Board */}
        <div className="flex-1 overflow-auto p-3 lg:p-8 flex flex-col items-center justify-center gap-4">
          <div
            className="grid gap-0.5 lg:gap-1 mx-auto w-full max-w-[520px] lg:max-w-[820px] max-lg:landscape:max-w-[calc(100dvh-6rem)]"
            style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: GRID_SIZE }, (_, row) =>
              Array.from({ length: GRID_SIZE }, (_, col) => {
                const key = `${row}-${col}`;
                const cell = cellMap.get(key);
                if (!cell) {
                  return <div key={key} className={`${t.emptyCell} rounded-sm aspect-square`} />;
                }
                const style = CATEGORY_STYLES[cell.category as keyof typeof CATEGORY_STYLES];
                const teamsHere = state.teams.filter(
                  (team) => team.position === cell.squareIndex && team.id !== ghost?.teamId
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
                          style={{ backgroundColor: TEAM_COLORS[state.teams.find((team) => team.id === ghost.teamId)?.colorKey ?? 'red'].piece }}
                        />
                      </div>
                    )}
                    {teamsHere.length > 0 && (
                      <div className="absolute inset-0 flex items-center justify-center gap-0.5 flex-wrap p-0.5">
                        {teamsHere.map((team) => (
                          <div
                            key={team.id}
                            className={`${pieceSizeClass(teamsHere.length)} rounded-full border border-white shadow`}
                            style={{ backgroundColor: TEAM_COLORS[team.colorKey].piece }}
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

        {/* Sidebar on desktop / footer on mobile: turn + dice + acting controls */}
        <div className={`lg:w-96 lg:shrink-0 max-lg:landscape:w-80 max-lg:landscape:shrink-0 border-t lg:border-t-0 lg:border-l max-lg:landscape:border-t-0 max-lg:landscape:border-l ${t.border} p-4 lg:p-6 max-lg:landscape:p-3 space-y-4 max-lg:landscape:space-y-2 lg:overflow-y-auto max-lg:landscape:overflow-y-auto flex flex-col`}>
          {currentTeam && (
            <div className="flex items-center gap-4">
              <div
                className="w-4 h-4 rounded-full border-2 border-white shrink-0"
                style={{ backgroundColor: TEAM_COLORS[currentTeam.colorKey].piece }}
              />
              <div>
                <p className={`text-xs ${t.textMuted}`}>Turno de</p>
                <p className={`font-bold text-lg ${TEAM_COLORS[currentTeam.colorKey].text}`}>{currentTeam.name}</p>
              </div>
              <div className="ml-auto text-5xl max-lg:landscape:text-3xl select-none">
                {diceDisplay ? DICE_FACES[diceDisplay] : '🎲'}
              </div>
            </div>
          )}

          {state.phase === 'rolling' && (
            <button
              type="button"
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
              <div className={`${CATEGORY_STYLES[targetCategory].bg} rounded-xl p-4 max-lg:landscape:p-2.5 flex items-center justify-center gap-3`}>
                <span className="text-3xl max-lg:landscape:text-2xl">{CATEGORY_STYLES[targetCategory].emoji}</span>
                <span className={`${CATEGORY_STYLES[targetCategory].text} font-bold text-xl max-lg:landscape:text-base`}>{CATEGORY_STYLES[targetCategory].label}</span>
              </div>

              {!timerRunning && timeLeft === state.config.timePerRound && (
                <button
                  type="button"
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
                      <div className={`flex items-center gap-1.5 ${t.textMuted}`}>
                        <Timer size={16} /> <span>Tiempo</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={startTimer}
                          title="Reiniciar tiempo"
                          className={`flex items-center gap-1 text-xs border rounded-lg px-2 py-1 transition-colors ${t.btnGhost}`}
                        >
                          <RotateCcw size={13} /> Reiniciar
                        </button>
                        <span className={`font-mono font-bold text-xl ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : t.text}`}>
                          {timeLeft}s
                        </span>
                      </div>
                    </div>
                    <div className={`w-full ${t.track} rounded-full h-2.5`}>
                      <div className={`h-2.5 rounded-full transition-all ${timeColor}`} style={{ width: `${timePercent}%` }} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => resolveRound(true)}
                      disabled={!canAct}
                      className="bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                      <CheckCircle2 size={20} /> Adivinaron
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveRound(false)}
                      disabled={!canAct}
                      className="bg-red-800 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                      <XCircle size={20} /> No
                    </button>
                  </div>
                </>
              )}

              <div className={`pt-2 border-t ${t.border}`}>
                <p className={`text-xs ${t.textMuted}`}>
                  Si se cambia la carta, el otro equipo puede adivinarla y robar el turno
                  (en Frenético), y lo mismo si la categoría es «Todos juegan». En ese caso,
                  presiona «No adivinaron».
                </p>
              </div>
            </div>
          )}

          {/* Leyenda de colores */}
          <div className={`lg:mt-auto max-lg:landscape:hidden pt-4 border-t ${t.border} grid grid-cols-1 gap-1.5 text-xs`}>
            {CATEGORIES.map((category) => {
              const style = CATEGORY_STYLES[category];
              return (
                <div key={category} className={`flex items-center gap-2 ${t.legend} rounded-lg px-2.5 py-1.5`}>
                  <span className={`w-3.5 h-3.5 rounded-sm shrink-0 ${style.bg}`} />
                  <span className={`font-semibold shrink-0 ${t.text}`}>{style.label}:</span>
                  <span className={`${t.textMuted} truncate`}>{style.description}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
