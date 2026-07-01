'use client';

import { Sword, Castle, Lock, Crown } from 'lucide-react';
import { BackButton } from '@/app/BackButton';
import type { ImpostorGame } from './hooks/useImpostorGame';

const MODE_ICON: Record<string, React.ReactNode> = {
  lol: <Sword size={48} className="text-yellow-500" />,
  clash: <Castle size={48} className="text-blue-400" />,
  minecraft: <Lock size={48} className="text-green-500" />,
  custom: <Crown size={48} className="text-purple-500" />,
};

const ACCENT: Record<string, { bar: string; border: string; shadow: string; btn: string }> = {
  lol:       { bar: 'from-blue-900 via-yellow-500 to-blue-900', border: 'border-yellow-600/50 shadow-yellow-500/20', shadow: 'shadow-yellow-900/50', btn: 'from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 border-blue-400' },
  clash:     { bar: 'from-blue-900 via-red-500 to-blue-900',    border: 'border-red-600/50 shadow-red-500/20',       shadow: 'shadow-red-900/50',    btn: 'from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 border-red-400' },
  minecraft: { bar: 'from-green-900 via-green-500 to-green-900',border: 'border-green-600/50 shadow-green-500/20',   shadow: 'shadow-green-900/50',  btn: 'from-green-700 to-green-600 hover:from-green-600 hover:to-green-500 border-green-400' },
  custom:    { bar: 'from-purple-900 via-purple-500 to-purple-900',border: 'border-purple-600/50 shadow-purple-500/20',shadow: 'shadow-purple-900/50', btn: 'from-purple-700 to-purple-600 hover:from-purple-600 hover:to-purple-500 border-purple-400' },
};

export function SetupScreen({ game }: { game: ImpostorGame }) {
  const {
    gameMode, setGameMode, playerCount, setPlayerCount,
    impostorCount, setImpostorCount, randomImpostors, setRandomImpostors,
    minRandomImpostors, setMinRandomImpostors, maxRandomImpostors, setMaxRandomImpostors,
    hintsEnabled, setHintsEnabled, customInput, handleCustomInput,
    customElements, customHints, showHelpModal, setShowHelpModal,
    config, startGame, copyToClipboard, getAIExample,
  } = game;

  const accent = ACCENT[gameMode] ?? ACCENT.lol;

  return (
    <div className="relative min-h-screen bg-slate-900 text-blue-100 flex flex-col items-center justify-center p-4 font-sans">
      <BackButton />
      <div className="w-full max-w-md bg-slate-800 border-2 border-slate-600 rounded-xl shadow-2xl shadow-blue-900/50 p-8 relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${accent.bar}`} />

        <div className="flex justify-center mb-6">
          <div className={`p-4 bg-slate-900 rounded-full border shadow-lg transition-colors duration-300 ${accent.border}`}>
            {MODE_ICON[gameMode]}
          </div>
        </div>

        <h1 className="text-4xl font-bold text-center mb-2 text-white uppercase tracking-wider">{config.title}</h1>
        <p className="text-center text-blue-300 mb-8 text-sm">
          Encuentra al que no conoce {gameMode === 'lol' ? 'al campeón' : gameMode === 'clash' ? 'la carta' : 'el elemento'}
        </p>

        <div className="space-y-6">
          {/* Selector de modo */}
          <div className="grid grid-cols-2 bg-slate-900 p-1 rounded-lg border border-slate-700 gap-1">
            {(['lol', 'clash', 'minecraft', 'custom'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setGameMode(mode)}
                className={`py-3 rounded-md font-bold text-xs uppercase tracking-wide transition-all ${
                  gameMode === mode
                    ? mode === 'lol' ? 'bg-yellow-600 text-white shadow-lg'
                    : mode === 'clash' ? 'bg-blue-600 text-white shadow-lg'
                    : mode === 'minecraft' ? 'bg-green-600 text-white shadow-lg'
                    : 'bg-purple-600 text-white shadow-lg'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {mode === 'custom' ? 'Personalizado' : mode === 'lol' ? 'LoL' : mode === 'clash' ? 'Clash' : 'Minecraft'}
              </button>
            ))}
          </div>

          {/* Modo personalizado */}
          {gameMode === 'custom' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-purple-300 font-semibold uppercase text-xs tracking-widest">Pistas</label>
                <button
                  onClick={() => setHintsEnabled(!hintsEnabled)}
                  className={`px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-all ${
                    hintsEnabled ? 'bg-green-600 hover:bg-green-500 text-white' : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {hintsEnabled ? '✓ Activadas' : 'Desactivadas'}
                </button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-purple-300 font-semibold uppercase text-xs tracking-widest">Ingresa tus elementos</label>
                  <button
                    onClick={() => setShowHelpModal(true)}
                    className="px-3 py-1 bg-purple-900/50 hover:bg-purple-800/50 text-purple-300 text-xs rounded border border-purple-600/50 transition-colors"
                  >
                    ? Ayuda
                  </button>
                </div>
                <textarea
                  value={customInput}
                  onChange={(e) => handleCustomInput(e.target.value)}
                  placeholder={hintsEnabled ? 'Pega aquí el JSON generado por la IA...' : 'Elemento1, Elemento2, Elemento3, ...'}
                  className="w-full px-4 py-3 bg-slate-900 border border-purple-600/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none font-mono text-sm"
                  rows={hintsEnabled ? 6 : 3}
                />
                {customElements.length > 0 && (
                  <p className="text-xs text-purple-400">
                    {customElements.length} elemento{customElements.length !== 1 ? 's' : ''} detectado{customElements.length !== 1 ? 's' : ''}
                    {hintsEnabled && Object.keys(customHints).length > 0 && ' con pistas'}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Jugadores */}
          <div className="flex flex-col space-y-2">
            <label className="text-blue-200 font-semibold uppercase text-xs tracking-widest">Número de Jugadores</label>
            <div className="flex items-center justify-between bg-slate-900 rounded-lg p-2 border border-slate-700">
              <button
                onClick={() => {
                  const n = Math.max(3, playerCount - 1);
                  setPlayerCount(n);
                  if (maxRandomImpostors >= n) setMaxRandomImpostors(Math.max(1, n - 1));
                  if (minRandomImpostors >= n) setMinRandomImpostors(Math.max(1, n - 1));
                }}
                className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors"
              >-</button>
              <span className="text-3xl font-bold text-white">{playerCount}</span>
              <button
                onClick={() => setPlayerCount(Math.min(20, playerCount + 1))}
                className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors"
              >+</button>
            </div>
          </div>

          {/* Impostores */}
          <div className="flex flex-col space-y-2">
            <label className="text-red-200 font-semibold uppercase text-xs tracking-widest">Número de Impostores</label>
            <button
              onClick={() => setRandomImpostors(!randomImpostors)}
              className={`w-full py-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-all transform active:scale-95 ${
                randomImpostors
                  ? 'bg-orange-600 hover:bg-orange-500 text-white border-2 border-orange-400 shadow-lg shadow-orange-900/50'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-2 border-slate-700'
              }`}
            >
              {randomImpostors ? '🎲 Impostores Al Azar (Nadie sabe cuántos)' : '🎲 Impostores Al Azar'}
            </button>

            {!randomImpostors && (
              <div className="flex items-center justify-between bg-slate-900 rounded-lg p-2 border border-slate-700">
                <button onClick={() => setImpostorCount(Math.max(1, impostorCount - 1))} className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors">-</button>
                <span className="text-3xl font-bold text-white">{impostorCount}</span>
                <button onClick={() => setImpostorCount(Math.min(playerCount - 1, impostorCount + 1))} className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors">+</button>
              </div>
            )}

            {randomImpostors && (
              <div className="bg-slate-900 rounded-lg p-4 border border-orange-600/50 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-orange-300 text-sm font-semibold">Rango: {minRandomImpostors} a {maxRandomImpostors}</span>
                  <span className="text-orange-400 text-xs">(máximo {playerCount - 1})</span>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-orange-200 text-xs uppercase tracking-wider">Mínimo</label>
                    <span className="text-orange-400 font-bold">{minRandomImpostors}</span>
                  </div>
                  <input type="range" min="1" max={maxRandomImpostors} value={minRandomImpostors} onChange={(e) => setMinRandomImpostors(Number(e.target.value))} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500" />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-orange-200 text-xs uppercase tracking-wider">Máximo</label>
                    <span className="text-orange-400 font-bold">{maxRandomImpostors}</span>
                  </div>
                  <input type="range" min={minRandomImpostors} max={playerCount - 1} value={maxRandomImpostors} onChange={(e) => setMaxRandomImpostors(Number(e.target.value))} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500" />
                </div>
                <p className="text-xs text-orange-400 text-center">
                  El número de impostores será sorpresa entre {minRandomImpostors} y {maxRandomImpostors}
                </p>
              </div>
            )}
          </div>

          {/* Pistas (solo para modos predefinidos) */}
          {gameMode !== 'custom' && (
            <div className="flex flex-col space-y-2">
              <label className="text-green-200 font-semibold uppercase text-xs tracking-widest">Pistas</label>
              <button
                onClick={() => setHintsEnabled(!hintsEnabled)}
                className={`w-full py-4 rounded-lg font-bold text-sm uppercase tracking-wider transition-all transform active:scale-95 ${
                  hintsEnabled
                    ? 'bg-green-600 hover:bg-green-500 text-white border-2 border-green-400 shadow-lg shadow-green-900/50'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-2 border-slate-700'
                }`}
              >
                {hintsEnabled ? '✓ Pistas Activadas' : 'Pistas Desactivadas'}
              </button>
              {hintsEnabled && (
                <p className="text-xs text-green-400 text-center">
                  Solo los impostores verán una pista aleatoria con su categoría
                </p>
              )}
            </div>
          )}

          <button
            onClick={startGame}
            className={`w-full py-4 font-bold text-lg uppercase tracking-widest rounded border shadow-lg transition-all transform active:scale-95 text-white bg-gradient-to-r ${accent.btn} ${accent.shadow}`}
          >
            Iniciar Partida
          </button>
        </div>
      </div>

      {/* Modal de Ayuda */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 border-2 border-purple-600 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 relative">
            <button onClick={() => setShowHelpModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors">✕</button>
            <h2 className="text-2xl font-bold text-purple-400 mb-4">Ayuda - Modo Personalizado</h2>
            <div className="space-y-4">
              <p className="text-slate-300">Puedes usar una IA (ChatGPT, Claude, etc.) para generar tus elementos personalizados.</p>
              <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-semibold text-purple-300">{hintsEnabled ? 'Ejemplo CON pistas' : 'Ejemplo SIN pistas'}</h3>
                  <button onClick={() => copyToClipboard(getAIExample())} className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded transition-colors">Copiar</button>
                </div>
                <pre className="text-xs text-slate-300 whitespace-pre-wrap overflow-x-auto">{getAIExample()}</pre>
              </div>
              <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
                <p className="text-sm text-blue-300">Activa o desactiva las pistas arriba para ver ejemplos diferentes.</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-purple-300">Pasos:</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-slate-300">
                  <li>Copia el ejemplo de arriba</li>
                  <li>Pégalo en tu IA favorita y reemplaza [TU TEMA]</li>
                  <li>Copia la respuesta de la IA</li>
                  <li>Pégala en el campo de texto</li>
                  <li>¡Listo para jugar!</li>
                </ol>
              </div>
            </div>
            <button onClick={() => setShowHelpModal(false)} className="w-full mt-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg transition-colors">Entendido</button>
          </div>
        </div>
      )}
    </div>
  );
}
