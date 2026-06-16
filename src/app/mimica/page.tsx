'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Drama, Plus, Trash2, ArrowRight } from 'lucide-react';
import type { TeamColor, Team, GameState, StartSide, GameMode } from '@/lib/mimica/game';
import { TEAM_COLORS } from '@/lib/mimica/game';

const DEFAULT_COLORS: TeamColor[] = ['red', 'blue', 'green', 'yellow'];
const ALL_COLORS = Object.keys(TEAM_COLORS) as TeamColor[];
const TIME_OPTIONS = [30, 45, 60, 90];

function makeTeam(name: string, colorKey: TeamColor): Team {
  return { id: crypto.randomUUID(), name, colorKey, position: 0 };
}

export default function MimicaLobby() {
  const router = useRouter();
  const [teams, setTeams] = useState<Team[]>([
    makeTeam('Equipo 1', 'red'),
    makeTeam('Equipo 2', 'blue'),
  ]);
  const [timePerRound, setTimePerRound] = useState(60);
  const [startFrom, setStartFrom] = useState<StartSide>('red');
  const [mode, setMode] = useState<GameMode>('clasico');
  const [error, setError] = useState('');

  function addTeam() {
    if (teams.length >= 4) return;
    const usedColors = teams.map((t) => t.colorKey);
    const color = ALL_COLORS.find((c) => !usedColors.includes(c)) ?? DEFAULT_COLORS[teams.length];
    setTeams([...teams, makeTeam(`Equipo ${teams.length + 1}`, color)]);
  }

  function removeTeam(id: string) {
    if (teams.length <= 2) return;
    setTeams(teams.filter((t) => t.id !== id));
  }

  function updateTeam(id: string, patch: Partial<Team>) {
    setTeams(teams.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  function startGame() {
    if (teams.some((t) => !t.name.trim())) {
      setError('Todos los equipos deben tener nombre');
      return;
    }
    const state: GameState = {
      teams: teams.map((t) => ({ ...t, name: t.name.trim(), position: 0 })),
      currentTeamIndex: 0,
      phase: 'rolling',
      mode,
      diceResult: null,
      targetPosition: null,
      winnerId: null,
      cardReplaced: false,
      config: { timePerRound, startFrom },
    };
    localStorage.setItem('mimica_game', JSON.stringify(state));
    router.push('/mimica/board');
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Drama className="text-orange-400" size={36} />
            <h1 className="text-4xl font-bold text-orange-400">Mímica</h1>
          </div>
          <p className="text-gray-400 text-sm">Actúa la palabra · Sin hablar ni escribir</p>
        </div>

        {/* Mode */}
        <div className="bg-gray-900 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Modo de juego</h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setMode('clasico')}
              className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                mode === 'clasico'
                  ? 'bg-orange-600 border-orange-500 text-white'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              🎯 Clásico
            </button>
            <button
              onClick={() => setMode('frenetico')}
              className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                mode === 'frenetico'
                  ? 'bg-orange-600 border-orange-500 text-white'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              🔥 Frenético
            </button>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">
            {mode === 'clasico'
              ? 'Cada equipo tira una vez por turno y se pasa el turno al siguiente.'
              : 'Un equipo sigue jugando hasta que falla. Puede cambiar de carta, pero los demás pueden robarle el turno si la adivinan. Para ganar hay que caer justo en la última casilla — si el dado sobra, se rebota hacia atrás.'}
          </p>
        </div>

        {/* Teams */}
        <div className="bg-gray-900 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Equipos</h2>

          {teams.map((team) => (
            <div key={team.id} className="flex items-center gap-3">
              {/* Color picker */}
              <div className="relative group">
                <div className={`w-9 h-9 rounded-full border-2 cursor-pointer ${TEAM_COLORS[team.colorKey].bg} ${TEAM_COLORS[team.colorKey].border}`} />
                <div className="absolute left-0 top-11 z-10 hidden group-hover:flex flex-wrap gap-1.5 bg-gray-800 border border-gray-700 rounded-xl p-2 shadow-xl w-[120px]">
                  {ALL_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateTeam(team.id, { colorKey: c })}
                      className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${TEAM_COLORS[c].bg} ${team.colorKey === c ? 'border-white' : 'border-transparent'}`}
                    />
                  ))}
                </div>
              </div>

              {/* Name input */}
              <input
                className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors text-sm"
                placeholder={`Equipo ${teams.indexOf(team) + 1}`}
                value={team.name}
                onChange={(e) => updateTeam(team.id, { name: e.target.value })}
                maxLength={20}
              />

              {/* Remove */}
              <button
                onClick={() => removeTeam(team.id)}
                disabled={teams.length <= 2}
                className="text-gray-600 hover:text-red-400 disabled:opacity-30 transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}

          {teams.length < 4 && (
            <button
              onClick={addTeam}
              className="w-full py-2.5 border border-dashed border-gray-700 rounded-xl text-gray-500 hover:text-gray-300 hover:border-gray-600 transition-colors text-sm flex items-center justify-center gap-2"
            >
              <Plus size={16} /> Añadir equipo
            </button>
          )}
        </div>

        {/* Time */}
        <div className="bg-gray-900 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Tiempo por ronda</h2>
          <div className="grid grid-cols-4 gap-2">
            {TIME_OPTIONS.map((t) => (
              <button
                key={t}
                onClick={() => setTimePerRound(t)}
                className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                  timePerRound === t
                    ? 'bg-orange-600 border-orange-500 text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                }`}
              >
                {t}s
              </button>
            ))}
          </div>
        </div>

        {/* Start side */}
        <div className="bg-gray-900 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Empezar desde</h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setStartFrom('red')}
              className={`py-2.5 rounded-xl text-sm font-medium border transition-all flex items-center justify-center gap-2 ${
                startFrom === 'red'
                  ? 'bg-red-600 border-red-500 text-white'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              🔴 Extremo rojo
            </button>
            <button
              onClick={() => setStartFrom('yellow')}
              className={`py-2.5 rounded-xl text-sm font-medium border transition-all flex items-center justify-center gap-2 ${
                startFrom === 'yellow'
                  ? 'bg-yellow-500 border-yellow-400 text-white'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              🟡 Extremo amarillo
            </button>
          </div>
        </div>

        {error && <p className="text-red-400 text-sm text-center">{error}</p>}

        <button
          onClick={startGame}
          className="w-full bg-orange-600 hover:bg-orange-500 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors text-lg"
        >
          Comenzar <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}
