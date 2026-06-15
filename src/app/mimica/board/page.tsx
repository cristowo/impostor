'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Drama, Dices, Trophy } from 'lucide-react';
import type { GameState, RoundInfo, RoundResult } from '@/lib/mimica/game';
import {
  TEAM_COLORS,
  BOARD_COLS,
  BOARD_ROWS,
  BOARD_SIZE,
  SQUARE_CATEGORIES,
  CATEGORY_STYLES,
  getGridPosition,
  rollDice,
} from '@/lib/mimica/game';
import { getMimicaWord } from '@/lib/mimica/words';

export default function MimicaBoard() {
  const router = useRouter();
  const [state, setState] = useState<GameState | null>(null);
  const [rolling, setRolling] = useState(false);
  const [diceAnim, setDiceAnim] = useState<number | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem('mimica_game');
    if (!raw) { router.replace('/mimica'); return; }
    const parsed: GameState = JSON.parse(raw);
    setState(parsed);

    // Process any pending result from cards page
    const resultRaw = localStorage.getItem('mimica_result');
    const roundRaw = localStorage.getItem('mimica_round');
    if (resultRaw && roundRaw) {
      const result: RoundResult = JSON.parse(resultRaw);
      const round: RoundInfo = JSON.parse(roundRaw);
      localStorage.removeItem('mimica_result');
      localStorage.removeItem('mimica_round');

      if (result.success) {
        const next = { ...parsed };
        const team = next.teams[next.currentTeamIndex];
        team.position = Math.min(round.targetPosition, BOARD_SIZE - 1);

        if (team.position >= BOARD_SIZE - 1) {
          next.phase = 'won';
          next.winnerId = team.id;
        } else {
          next.phase = 'rolling';
          next.currentTeamIndex = (next.currentTeamIndex + 1) % next.teams.length;
          next.diceResult = null;
        }
        localStorage.setItem('mimica_game', JSON.stringify(next));
        setState(next);
      } else {
        // No move on failure
        const next = { ...parsed };
        next.phase = 'rolling';
        next.currentTeamIndex = (next.currentTeamIndex + 1) % next.teams.length;
        next.diceResult = null;
        localStorage.setItem('mimica_game', JSON.stringify(next));
        setState(next);
      }
    }
  }, [router]);

  const currentTeam = state ? state.teams[state.currentTeamIndex] : null;

  const handleRoll = useCallback(() => {
    if (!state || rolling || state.phase !== 'rolling') return;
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

        const next: GameState = {
          ...state,
          teams: state.teams.map((t) => ({ ...t })),
          diceResult: result,
          phase: 'playing',
        };
        localStorage.setItem('mimica_game', JSON.stringify(next));
        setState(next);

        // Navigate to cards
        if (!currentTeam) return;
        const targetPosition = Math.min(currentTeam.position + result, BOARD_SIZE - 1);
        const category = SQUARE_CATEGORIES[targetPosition];
        const playableCategory = (category === 'inicio' || category === 'meta') ? 'varios' : category;
        const word = getMimicaWord(playableCategory);

        const round: RoundInfo = {
          teamId: currentTeam.id,
          category: playableCategory,
          timeLimit: state.config.timePerRound,
          word,
          diceResult: result,
          targetPosition,
        };
        localStorage.setItem('mimica_round', JSON.stringify(round));
        setTimeout(() => router.push('/mimica/cards'), 600);
      }
    }, 80);
  }, [state, rolling, currentTeam, router]);

  function resetGame() {
    localStorage.removeItem('mimica_game');
    localStorage.removeItem('mimica_round');
    localStorage.removeItem('mimica_result');
    router.replace('/mimica');
  }

  if (!state) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

  // Win screen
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

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-800">
        <Drama className="text-orange-400" size={24} />
        <span className="font-bold text-orange-400 text-lg">Mímica</span>
        <div className="ml-auto flex gap-2">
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
                <span className="text-xs text-gray-300">{team.position}/{BOARD_SIZE - 1}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-auto p-3">
        <div
          className="grid gap-1 mx-auto"
          style={{
            gridTemplateColumns: `repeat(${BOARD_COLS}, minmax(0, 1fr))`,
            maxWidth: '480px',
          }}
        >
          {Array.from({ length: BOARD_ROWS }, (_, row) =>
            Array.from({ length: BOARD_COLS }, (_, col) => {
              // Board renders bottom→top visually: flip row
              const displayRow = BOARD_ROWS - 1 - row;
              const idx = displayRow % 2 === 0
                ? displayRow * BOARD_COLS + col
                : displayRow * BOARD_COLS + (BOARD_COLS - 1 - col);

              const cat = SQUARE_CATEGORIES[idx];
              const style = CATEGORY_STYLES[cat];
              const teamsHere = state.teams.filter((t) => t.position === idx);
              const isCurrent = currentTeam ? state.teams.findIndex((t) => t.id === currentTeam.id) >= 0 && teamsHere.some((t) => t.id === currentTeam.id) : false;

              return (
                <div
                  key={idx}
                  className={`relative ${style.bg} rounded-md aspect-square flex flex-col items-center justify-center text-xs font-bold border-2 ${
                    isCurrent && state.phase === 'rolling' ? 'border-white animate-pulse' : 'border-transparent'
                  }`}
                >
                  <span className="text-base leading-none">{style.emoji}</span>
                  <span className="text-[9px] text-white/70 leading-tight text-center px-0.5">{idx === 0 ? 'GO' : idx === BOARD_SIZE - 1 ? 'FIN' : idx}</span>
                  {/* Team pieces */}
                  {teamsHere.length > 0 && (
                    <div className="absolute -top-1 -right-1 flex gap-0.5 flex-wrap max-w-[28px]">
                      {teamsHere.map((t) => (
                        <div
                          key={t.id}
                          className="w-3.5 h-3.5 rounded-full border border-white shadow"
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

      {/* Footer: current team + dice */}
      <div className="border-t border-gray-800 p-4">
        {currentTeam && (
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-4 h-4 rounded-full border-2 border-white"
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

        <button
          onClick={handleRoll}
          disabled={rolling || state.phase !== 'rolling'}
          className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 transition-colors text-lg"
        >
          <Dices size={24} />
          {rolling ? 'Tirando...' : state.phase === 'playing' ? 'Esperando resultado...' : 'Tirar dado'}
        </button>
      </div>
    </div>
  );
}
