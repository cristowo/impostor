'use client';

import type { ImpostorGame } from './hooks/useImpostorGame';

const DOT_COLOR: Record<string, string> = {
  lol: 'bg-yellow-500',
  clash: 'bg-blue-500',
  minecraft: 'bg-green-500',
  custom: 'bg-purple-500',
};

const EXAMPLES: Record<string, [string, string]> = {
  lol: ['¿Usa maná?', '¿Es top laner?'],
  clash: ['¿Ataca aire?', '¿Cuesta 4 de elixir?'],
  minecraft: ['¿Es un mob?', '¿Se encuentra en el Nether?'],
  custom: ['Pregunta 1', 'Pregunta 2'],
};

export function PlayingScreen({ game }: { game: ImpostorGame }) {
  const { gameMode, setGameState } = game;
  const dotColor = DOT_COLOR[gameMode] ?? DOT_COLOR.lol;
  const [ex1, ex2] = EXAMPLES[gameMode] ?? EXAMPLES.custom;
  const subject = gameMode === 'lol' ? 'el campeón' : gameMode === 'clash' ? 'la carta' : 'el elemento';

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-md space-y-8">
        <div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700 backdrop-blur-sm">
          <h1 className="text-3xl font-bold text-white mb-4 uppercase tracking-widest border-b border-slate-700 pb-4">
            En Curso
          </h1>
          <p className="text-blue-200 text-lg mb-6 leading-relaxed">
            Hagan preguntas por turnos sobre {subject}.<br />
            <span className="text-sm text-slate-400 block mt-2">
              (Ej: "{ex1}", "{ex2}")
            </span>
          </p>
          <div className="flex justify-center space-x-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full animate-bounce ${dotColor}`}
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        </div>

        <button
          onClick={() => setGameState('finished')}
          className="w-full py-4 bg-red-900/80 hover:bg-red-800 text-red-100 font-bold uppercase tracking-widest rounded border border-red-700 shadow-lg transition-all"
        >
          Revelar Resultados
        </button>
      </div>
    </div>
  );
}
