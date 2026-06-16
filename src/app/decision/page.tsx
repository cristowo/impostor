import Link from 'next/link';
import { Dices, Hand } from 'lucide-react';

const GAMES = [
  {
    href: '/decision/dados',
    icon: <Dices size={40} className="text-indigo-400" />,
    title: 'Dados',
    description: 'Lanza entre 1 y 9 dados a la vez y mira el resultado y la suma total.',
    accent: 'border-indigo-600/40 hover:border-indigo-500/70 shadow-indigo-900/20',
  },
  {
    href: '/decision/dedo',
    icon: <Hand size={40} className="text-pink-400" />,
    title: 'Dedo en la pantalla',
    description: 'Todos ponen el dedo en la pantalla (o mantienen una tecla) y la app elige a uno al azar.',
    accent: 'border-pink-600/40 hover:border-pink-500/70 shadow-pink-900/20',
  },
];

export default function DecisionHub() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-black text-white mb-2">Decisión</h1>
          <p className="text-slate-400 text-sm">Mini-juegos rápidos para decidir algo al azar</p>
        </div>

        <div className="space-y-4">
          {GAMES.map((game) => (
            <Link
              key={game.href}
              href={game.href}
              className={`group flex items-start gap-5 p-6 bg-slate-800 border-2 rounded-xl shadow-lg transition-all duration-200 ${game.accent}`}
            >
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-700 group-hover:border-slate-600 transition-colors shrink-0">
                {game.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-white mb-1">{game.title}</h2>
                <p className="text-slate-400 text-sm leading-relaxed">{game.description}</p>
              </div>
            </Link>
          ))}
        </div>

        <Link href="/" className="block text-center text-slate-500 hover:text-slate-300 text-sm transition-colors">
          ← Volver al inicio
        </Link>
      </div>
    </div>
  );
}
