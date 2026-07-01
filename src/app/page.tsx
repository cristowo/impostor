'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Sword, Palette, Drama, Dices, Shuffle, LayoutGrid, X, Bomb, type LucideIcon } from 'lucide-react';

interface Game {
  href: string;
  icon: LucideIcon;
  title: string;
  tag: string;
  gradient: string;
  ring: string;
  glow: string;
  modal?: boolean;
}

const GAMES: Game[] = [
  { href: '/impostor', icon: Sword, title: 'Impostor', tag: 'Local', gradient: 'from-yellow-600 to-amber-800', ring: 'ring-yellow-400/30', glow: 'shadow-yellow-500/20 hover:shadow-yellow-500/40' },
  { href: '/pinturillo', icon: Palette, title: 'Pinturillo', tag: 'Online', gradient: 'from-purple-600 to-purple-900', ring: 'ring-purple-400/30', glow: 'shadow-purple-500/20 hover:shadow-purple-500/40' },
  { href: '/mimica', icon: Drama, title: 'Mímica', tag: 'Equipos', gradient: 'from-orange-600 to-orange-900', ring: 'ring-orange-400/30', glow: 'shadow-orange-500/20 hover:shadow-orange-500/40', modal: true },
  { href: '/decision', icon: Dices, title: 'Decisión', tag: 'Rápido', gradient: 'from-indigo-600 to-indigo-900', ring: 'ring-indigo-400/30', glow: 'shadow-indigo-500/20 hover:shadow-indigo-500/40' },
  { href: '/bomba', icon: Bomb, title: 'Bomba', tag: 'Local', gradient: 'from-red-600 to-red-900', ring: 'ring-red-400/30', glow: 'shadow-red-500/20 hover:shadow-red-500/40' },
];

function TileContent({ game }: { game: Game }) {
  const Icon = game.icon;
  return (
    <>
      {/* Marca de agua */}
      <Icon size={130} className="absolute -right-5 -bottom-5 text-white/10 rotate-12 pointer-events-none" />
      {/* Brillo superior */}
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent pointer-events-none" />
      {/* Contenido */}
      <div className="relative h-full flex flex-col items-center justify-center gap-3 p-4">
        <div className="p-3 rounded-2xl bg-white/15 backdrop-blur-sm ring-1 ring-white/25 group-hover:scale-110 transition-transform">
          <Icon size={34} className="text-white drop-shadow" />
        </div>
        <span className="text-lg font-black tracking-wide">{game.title}</span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-white/90 bg-black/25 rounded-full px-2.5 py-0.5">
          {game.tag}
        </span>
      </div>
    </>
  );
}

export default function HomePage() {
  const [showMimica, setShowMimica] = useState(false);

  // Entrar desde el inicio arranca de cero: limpia el estado guardado.
  function resetCards() {
    localStorage.removeItem('mimica_cards');
  }
  function resetBoard() {
    localStorage.removeItem('mimica_game');
    localStorage.removeItem('mimica_history');
    localStorage.removeItem('mimica_future');
  }

  return (
    <div className="min-h-screen text-white flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_50%_0%,#1e293b_0%,#0f172a_70%)]">
      <div className="w-full max-w-md space-y-8">
        {/* Encabezado */}
        <div className="text-center">
          <h1 className="text-5xl font-black uppercase tracking-widest bg-gradient-to-r from-orange-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
            Juegos
          </h1>
          <p className="text-slate-400 text-sm mt-2">Reúne a tus amigos y juega</p>
        </div>

        {/* Mosaico */}
        <div className="grid grid-cols-2 gap-4">
          {GAMES.map((game) => {
            const cls = `group relative overflow-hidden aspect-square rounded-3xl bg-gradient-to-br ${game.gradient} ring-1 ${game.ring} shadow-xl ${game.glow} hover:-translate-y-1 active:translate-y-0 transition-all duration-200`;

            if (game.modal) {
              return (
                <button key={game.href} type="button" onClick={() => setShowMimica(true)} className={cls}>
                  <TileContent game={game} />
                </button>
              );
            }
            return (
              <Link key={game.href} href={game.href} className={cls}>
                <TileContent game={game} />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Modal Mímica: Tablero o Cartas */}
      {showMimica && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70 backdrop-blur-sm"
          onClick={() => setShowMimica(false)}
        >
          <div
            className="w-full max-w-xs bg-slate-800 rounded-3xl p-6 space-y-5 ring-1 ring-orange-500/30 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Drama className="text-orange-400" size={22} />
                <h2 className="text-lg font-bold">Mímica</h2>
              </div>
              <button type="button" onClick={() => setShowMimica(false)} className="text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <p className="text-slate-400 text-sm">¿Qué quieres abrir?</p>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/mimica"
                onClick={resetBoard}
                className="group flex flex-col items-center justify-center gap-2 py-5 bg-slate-900 hover:bg-slate-700 rounded-2xl ring-1 ring-orange-500/30 transition-colors"
              >
                <LayoutGrid size={30} className="text-orange-400 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-bold">Tablero</span>
              </Link>
              <Link
                href="/mimica/cards"
                onClick={resetCards}
                className="group flex flex-col items-center justify-center gap-2 py-5 bg-slate-900 hover:bg-slate-700 rounded-2xl ring-1 ring-orange-500/30 transition-colors"
              >
                <Shuffle size={30} className="text-orange-400 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-bold">Cartas</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
