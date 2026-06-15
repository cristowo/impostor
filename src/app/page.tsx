import Link from 'next/link';
import { Sword, Palette, Drama } from 'lucide-react';

const GAMES = [
  {
    href: '/impostor',
    icon: <Sword size={40} className="text-yellow-400" />,
    title: 'Impostor',
    description: 'Encuentra al jugador que no conoce el elemento secreto. Pasa el móvil, sin conexión.',
    tag: 'Local · Pasa y juega',
    accent: 'border-yellow-600/40 hover:border-yellow-500/70 shadow-yellow-900/20',
    tagColor: 'bg-yellow-900/40 text-yellow-300',
  },
  {
    href: '/pinturillo',
    icon: <Palette size={40} className="text-purple-400" />,
    title: 'Pinturillo',
    description: 'Dibuja la palabra secreta para que tu equipo la adivine. Multijugador online en tiempo real.',
    tag: 'Online · Multijugador',
    accent: 'border-purple-600/40 hover:border-purple-500/70 shadow-purple-900/20',
    tagColor: 'bg-purple-900/40 text-purple-300',
  },
  {
    href: '/mimica',
    icon: <Drama size={40} className="text-orange-400" />,
    title: 'Mímica',
    description: 'Actúa la palabra sin hablar ni escribir. Tablero de serpentina con equipos y dados.',
    tag: 'Local · Por equipos',
    accent: 'border-orange-600/40 hover:border-orange-500/70 shadow-orange-900/20',
    tagColor: 'bg-orange-900/40 text-orange-300',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-5xl font-black uppercase tracking-widest text-white mb-2">Juegos</h1>
          <p className="text-slate-400 text-sm">Elige un juego para empezar</p>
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
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-xl font-bold text-white">{game.title}</h2>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${game.tagColor}`}>
                    {game.tag}
                  </span>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">{game.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
