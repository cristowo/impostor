'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sword, Users, Eye, EyeOff, RotateCcw, ShieldAlert, Crown, Lock, Castle, Palette } from 'lucide-react';
import {
  LOL_CHAMPIONS,
  LOL_CHAMPION_HINTS,
  LOL_CHAMPION_HINTS_CATEGORIES,
  CLASH_CARDS,
  CLASH_CARD_HINTS,
  CLASH_CARD_HINTS_CATEGORIES,
  MINECRAFT_ELEMENTS,
  MINECRAFT_HINTS,
  MINECRAFT_HINTS_CATEGORIES,
} from '@/lib/words';


export default function App() {
  // Estados del juego: 'setup', 'pass', 'reveal', 'playing', 'finished'
  const [gameState, setGameState] = useState('setup');
  const [playerCount, setPlayerCount] = useState(4);
  const [impostorCount, setImpostorCount] = useState(1);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [impostorIndices, setImpostorIndices] = useState<number[]>([]);
  const [currentSecretItem, setCurrentSecretItem] = useState('');
  const [isRevealing, setIsRevealing] = useState(false);
  
  // Nuevo estado para elegir el modo de juego
  const [gameMode, setGameMode] = useState('lol'); // 'lol', 'clash', 'minecraft' o 'custom'
  const [customInput, setCustomInput] = useState('');
  const [customElements, setCustomElements] = useState<string[]>([]);
  const [hintsEnabled, setHintsEnabled] = useState(false);
  const [impostorHints, setImpostorHints] = useState<{[key: number]: {hint: string, category: string}}>({}); // Almacena pista y categoría para cada impostor
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [customHints, setCustomHints] = useState<{[key: string]: string[]}>({});
  const [customCategories, setCustomCategories] = useState<{[key: string]: string[]}>({});
  const [randomImpostors, setRandomImpostors] = useState(false);
  const [minRandomImpostors, setMinRandomImpostors] = useState(1);
  const [maxRandomImpostors, setMaxRandomImpostors] = useState(2);

  // Configuración dinámica según el modo
  const getGameConfig = () => {
    if (gameMode === 'lol') {
      return { 
        title: 'Impostor LoL', 
        itemLabel: 'Campeón', 
        list: Object.keys(LOL_CHAMPION_HINTS), 
        hints: LOL_CHAMPION_HINTS,
        icon: <Sword size={48} className="text-yellow-500" /> 
      };
    } else if (gameMode === 'clash') {
      return { 
        title: 'Impostor Clash', 
        itemLabel: 'Carta', 
        list: Object.keys(CLASH_CARD_HINTS), 
        hints: CLASH_CARD_HINTS,
        icon: <Castle size={48} className="text-blue-400" /> 
      };
    } else if (gameMode === 'minecraft') {
      return { 
        title: 'Impostor Minecraft', 
        itemLabel: 'Elemento', 
        list: Object.keys(MINECRAFT_HINTS), 
        hints: MINECRAFT_HINTS,
        icon: <Lock size={48} className="text-green-500" /> 
      };
    } else {
      return { 
        title: 'Impostor Personalizado', 
        itemLabel: 'Elemento', 
        list: customElements, 
        hints: customHints,
        icon: <Crown size={48} className="text-purple-500" /> 
      };
    }
  };

  const config = getGameConfig();

  // Iniciar el juego
  const startGame = () => {
    const list = config.list;
    if (list.length === 0) {
      alert('Por favor ingresa al menos un elemento');
      return;
    }
    
    // Determinar el número de impostores
    let finalImpostorCount = impostorCount;
    if (randomImpostors) {
      // Generar un número aleatorio entre el mínimo y el máximo configurado
      const range = maxRandomImpostors - minRandomImpostors + 1;
      finalImpostorCount = Math.floor(Math.random() * range) + minRandomImpostors;
    }
    
    if (finalImpostorCount >= playerCount) {
      alert('El número de impostores debe ser menor al número de jugadores');
      return;
    }
    const randomItem = list[Math.floor(Math.random() * list.length)];
    
    // Generar múltiples impostores aleatorios sin repetir
    const impostors: number[] = [];
    while (impostors.length < finalImpostorCount) {
      const randomImpostor = Math.floor(Math.random() * playerCount) + 1;
      if (!impostors.includes(randomImpostor)) {
        impostors.push(randomImpostor);
      }
    }
    
    // Generar pistas aleatorias para cada impostor (solo si las pistas están habilitadas)
    const hintsMap: {[key: number]: {hint: string, category: string}} = {};
    if (hintsEnabled) {
      const hints = config.hints[randomItem as keyof typeof config.hints] as string[] | undefined;
      const categories = gameMode === 'lol' ? LOL_CHAMPION_HINTS_CATEGORIES : gameMode === 'clash' ? CLASH_CARD_HINTS_CATEGORIES : gameMode === 'minecraft' ? MINECRAFT_HINTS_CATEGORIES : customCategories;
      
      if (hints) {
        impostors.forEach(impostorIndex => {
          // Seleccionar una pista aleatoria
          const randomHint = hints[Math.floor(Math.random() * hints.length)];
          
          // Encontrar la categoría de esta pista
          let categoryName = '';
          for (const [catKey, catValues] of Object.entries(categories)) {
            if (catValues.includes(randomHint)) {
              categoryName = catKey;
              break;
            }
          }
          
          hintsMap[impostorIndex] = { hint: randomHint, category: categoryName };
        });
      }
    }
    
    setCurrentSecretItem(randomItem);
    setImpostorIndices(impostors);
    setImpostorHints(hintsMap);
    setCurrentPlayer(1);
    setGameState('pass');
  };

  // Procesar elementos personalizados
  const handleCustomInput = (value: string) => {
    setCustomInput(value);
    
    // Intentar parsear como JSON primero
    try {
      const parsed = JSON.parse(value);
      if (parsed.elementos && Array.isArray(parsed.elementos)) {
        setCustomElements(parsed.elementos);
        setCustomHints(parsed.pistas || {});
        setCustomCategories(parsed.categorias || {});
        return;
      }
    } catch (e) {
      // No es JSON válido, procesar como CSV
    }
    
    // Procesar como lista separada por comas
    const elements = value
      .split(',')
      .map(item => item.trim())
      .filter(item => item.length > 0);
    setCustomElements(elements);
    setCustomHints({});
    setCustomCategories({});
  };

  // Ir al siguiente jugador
  const nextPlayer = () => {
    if (currentPlayer >= playerCount) {
      setGameState('playing');
    } else {
      setCurrentPlayer(prev => prev + 1);
      setGameState('pass');
    }
    setIsRevealing(false);
  };

  // Reiniciar todo
  const resetGame = () => {
    setGameState('setup');
    setImpostorIndices([]);
    setCurrentSecretItem('');
    setCurrentPlayer(1);
  };

  // Copiar texto al portapapeles
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Generar ejemplo para IA
  const getAIExample = () => {
    if (hintsEnabled) {
      return `Dame una lista en formato JSON para un juego de impostores sobre [TU TEMA]. Necesito:
- Una lista de elementos
- Para cada elemento, 4 pistas organizadas en categorías
- Las categorías deben tener nombres descriptivos

Formato exacto:
{
  "elementos": ["Elemento1", "Elemento2", "Elemento3"],
  "pistas": {
    "Elemento1": ["Pista tipo 1", "Pista tipo 2", "Pista tipo 3", "Pista tipo 4"],
    "Elemento2": ["Pista tipo 1", "Pista tipo 2", "Pista tipo 3", "Pista tipo 4"]
  },
  "categorias": {
    "categoria1": ["Pista tipo 1"],
    "categoria2": ["Pista tipo 2"],
    "categoria3": ["Pista tipo 3"],
    "categoria4": ["Pista tipo 4"]
  }
}

Ejemplo con frutas:
{
  "elementos": ["Manzana", "Plátano", "Fresa"],
  "pistas": {
    "Manzana": ["Fruta", "Roja o verde", "Dulce", "Común"],
    "Plátano": ["Fruta", "Amarilla", "Dulce", "Tropical"],
    "Fresa": ["Fruta", "Roja", "Dulce y ácida", "Pequeña"]
  },
  "categorias": {
    "tipo": ["Fruta"],
    "color": ["Roja o verde", "Amarilla", "Roja"],
    "sabor": ["Dulce", "Dulce y ácida"],
    "caracteristica": ["Común", "Tropical", "Pequeña"]
  }
}`;
    } else {
      return `Dame una lista de elementos sobre [TU TEMA] para un juego de impostores.
Solo necesito los nombres separados por comas.

Ejemplo con frutas:
Manzana, Plátano, Fresa, Naranja, Uva, Sandía, Melón, Piña`;
    }
  };

  // Renderizado de la pantalla de Configuración
  if (gameState === 'setup') {
    return (
      <div className="min-h-screen bg-slate-900 text-blue-100 flex flex-col items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-slate-800 border-2 border-slate-600 rounded-xl shadow-2xl shadow-blue-900/50 p-8 relative overflow-hidden">
          <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${gameMode === 'lol' ? 'from-blue-900 via-yellow-500 to-blue-900' : gameMode === 'clash' ? 'from-blue-900 via-red-500 to-blue-900' : gameMode === 'minecraft' ? 'from-green-900 via-green-500 to-green-900' : 'from-purple-900 via-purple-500 to-purple-900'}`}></div>
          
          <div className="flex justify-center mb-6">
            <div className={`p-4 bg-slate-900 rounded-full border shadow-lg transition-colors duration-300 ${gameMode === 'lol' ? 'border-yellow-600/50 shadow-yellow-500/20' : gameMode === 'clash' ? 'border-red-600/50 shadow-red-500/20' : gameMode === 'minecraft' ? 'border-green-600/50 shadow-green-500/20' : 'border-purple-600/50 shadow-purple-500/20'}`}>
              {config.icon}
            </div>
          </div>

          <h1 className="text-4xl font-bold text-center mb-2 text-white uppercase tracking-wider">
            {config.title}
          </h1>
          <p className="text-center text-blue-300 mb-8 text-sm">
            Encuentra al que no conoce {gameMode === 'lol' ? 'al campeón' : gameMode === 'clash' ? 'la carta' : gameMode === 'minecraft' ? 'el elemento' : 'el elemento'}
          </p>

          <div className="space-y-6">
            {/* Selector de Juego */}
            <div className="grid grid-cols-2 bg-slate-900 p-1 rounded-lg border border-slate-700 gap-1">
              <button
                onClick={() => setGameMode('lol')}
                className={`py-3 rounded-md font-bold text-xs uppercase tracking-wide transition-all ${
                  gameMode === 'lol' 
                    ? 'bg-yellow-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                LoL
              </button>
              <button
                onClick={() => setGameMode('clash')}
                className={`py-3 rounded-md font-bold text-xs uppercase tracking-wide transition-all ${
                  gameMode === 'clash' 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Clash
              </button>
              <button
                onClick={() => setGameMode('minecraft')}
                className={`py-3 rounded-md font-bold text-xs uppercase tracking-wide transition-all ${
                  gameMode === 'minecraft' 
                    ? 'bg-green-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Minecraft
              </button>
              <button
                onClick={() => setGameMode('custom')}
                className={`py-3 rounded-md font-bold text-xs uppercase tracking-wide transition-all ${
                  gameMode === 'custom' 
                    ? 'bg-purple-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Personalizado
              </button>
            </div>

            {/* Input para modo personalizado */}
            {gameMode === 'custom' && (
              <div className="space-y-3">
                {/* Toggle de Pistas para personalizado */}
                <div className="flex items-center justify-between">
                  <label className="text-purple-300 font-semibold uppercase text-xs tracking-widest">Pistas</label>
                  <button
                    onClick={() => setHintsEnabled(!hintsEnabled)}
                    className={`px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-all ${
                      hintsEnabled
                        ? 'bg-green-600 hover:bg-green-500 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-700'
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
                      {hintsEnabled && Object.keys(customHints).length > 0 && ` con pistas`}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Selector de Jugadores */}
            <div className="flex flex-col space-y-2">
              <label className="text-blue-200 font-semibold uppercase text-xs tracking-widest">Número de Jugadores</label>
              <div className="flex items-center justify-between bg-slate-900 rounded-lg p-2 border border-slate-700">
                <button 
                  onClick={() => {
                    const newCount = Math.max(3, playerCount - 1);
                    setPlayerCount(newCount);
                    if (maxRandomImpostors >= newCount) {
                      setMaxRandomImpostors(Math.max(1, newCount - 1));
                    }
                    if (minRandomImpostors >= newCount) {
                      setMinRandomImpostors(Math.max(1, newCount - 1));
                    }
                  }}
                  className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors"
                >
                  -
                </button>
                <span className="text-3xl font-bold text-white">{playerCount}</span>
                <button 
                  onClick={() => {
                    const newCount = Math.min(20, playerCount + 1);
                    setPlayerCount(newCount);
                  }}
                  className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Selector de Impostores */}
            <div className="flex flex-col space-y-2">
              <label className="text-red-200 font-semibold uppercase text-xs tracking-widest">Número de Impostores</label>
              
              {/* Botón de modo aleatorio */}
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
              
              {/* Selector numérico (solo visible si no es aleatorio) */}
              {!randomImpostors && (
                <div className="flex items-center justify-between bg-slate-900 rounded-lg p-2 border border-slate-700">
                  <button 
                    onClick={() => setImpostorCount(Math.max(1, impostorCount - 1))}
                    className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors"
                  >
                    -
                  </button>
                  <span className="text-3xl font-bold text-white">{impostorCount}</span>
                  <button 
                    onClick={() => setImpostorCount(Math.min(playerCount - 1, impostorCount + 1))}
                    className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors"
                  >
                    +
                  </button>
                </div>
              )}
              
              {/* Slider para rango mínimo y máximo (solo visible en modo aleatorio) */}
              {randomImpostors && (
                <div className="bg-slate-900 rounded-lg p-4 border border-orange-600/50 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-orange-300 text-sm font-semibold">Rango: {minRandomImpostors} a {maxRandomImpostors}</span>
                    <span className="text-orange-400 text-xs">(máximo {playerCount - 1})</span>
                  </div>
                  
                  {/* Slider para mínimo */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-orange-200 text-xs uppercase tracking-wider">Mínimo</label>
                      <span className="text-orange-400 font-bold">{minRandomImpostors}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max={maxRandomImpostors}
                      value={minRandomImpostors}
                      onChange={(e) => setMinRandomImpostors(Number(e.target.value))}
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                    />
                  </div>
                  
                  {/* Slider para máximo */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-orange-200 text-xs uppercase tracking-wider">Máximo</label>
                      <span className="text-orange-400 font-bold">{maxRandomImpostors}</span>
                    </div>
                    <input
                      type="range"
                      min={minRandomImpostors}
                      max={playerCount - 1}
                      value={maxRandomImpostors}
                      onChange={(e) => setMaxRandomImpostors(Number(e.target.value))}
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                    />
                  </div>
                  
                  <p className="text-xs text-orange-400 text-center">
                    El número de impostores será sorpresa entre {minRandomImpostors} y {maxRandomImpostors}
                  </p>
                </div>
              )}
            </div>

            {/* Toggle de Pistas */}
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
                    {gameMode === 'custom' 
                      ? 'Solo los impostores verán una pista aleatoria (requiere formato JSON con pistas)'
                      : 'Solo los impostores verán una pista aleatoria con su categoría'
                    }
                  </p>
                )}
              </div>
            )}

            <button 
              onClick={startGame}
              className={`w-full py-4 font-bold text-lg uppercase tracking-widest rounded border shadow-lg transition-all transform active:scale-95 text-white
                ${gameMode === 'lol' 
                  ? 'bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 border-blue-400 shadow-blue-900/50'
                  : gameMode === 'clash'
                  ? 'bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 border-red-400 shadow-red-900/50'
                  : gameMode === 'minecraft'
                  ? 'bg-gradient-to-r from-green-700 to-green-600 hover:from-green-600 hover:to-green-500 border-green-400 shadow-green-900/50'
                  : 'bg-gradient-to-r from-purple-700 to-purple-600 hover:from-purple-600 hover:to-purple-500 border-purple-400 shadow-purple-900/50'
                }`}
            >
              Iniciar Partida
            </button>
          </div>
        </div>

        {/* Modal de Ayuda */}
        {showHelpModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-slate-800 border-2 border-purple-600 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 relative">
              <button
                onClick={() => setShowHelpModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
              
              <h2 className="text-2xl font-bold text-purple-400 mb-4">Ayuda - Modo Personalizado</h2>
              
              <div className="space-y-4">
                <p className="text-slate-300">
                  Puedes usar una IA (ChatGPT, Claude, etc.) para generar tus elementos personalizados.
                </p>

                <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold text-purple-300">
                      {hintsEnabled ? 'Ejemplo CON pistas' : 'Ejemplo SIN pistas'}
                    </h3>
                    <button
                      onClick={() => copyToClipboard(getAIExample())}
                      className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded transition-colors"
                    >
                      Copiar
                    </button>
                  </div>
                  <pre className="text-xs text-slate-300 whitespace-pre-wrap overflow-x-auto">
                    {getAIExample()}
                  </pre>
                </div>

                <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
                  <p className="text-sm text-blue-300">
                    💡 <strong>Tip:</strong> Activa o desactiva las pistas arriba para ver ejemplos diferentes.
                  </p>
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

              <button
                onClick={() => setShowHelpModal(false)}
                className="w-full mt-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-slate-700 text-center">
          <Link
            href="/pinturillo"
            className="inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors"
          >
            <Palette size={16} />
            Ir a Pinturillo (dibujo en pizarra)
          </Link>
        </div>
      </div>
    );
  }

  // Pantalla intermedia para pasar el teléfono
  if (gameState === 'pass') {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-md animate-fade-in">
          <Users size={64} className="mx-auto text-blue-400 mb-6 opacity-80" />
          <h2 className="text-2xl font-bold text-blue-100 mb-4 uppercase tracking-wide">
            Pásale el dispositivo al
          </h2>
          <h1 className={`text-5xl font-black text-transparent bg-clip-text mb-12 bg-gradient-to-b ${
            gameMode === 'lol' ? 'from-yellow-200 to-yellow-600' : gameMode === 'clash' ? 'from-blue-200 to-blue-600' : gameMode === 'minecraft' ? 'from-green-200 to-green-600' : 'from-purple-200 to-purple-600'
          }`}>
            JUGADOR {currentPlayer}
          </h1>
          
          <button 
            onClick={() => setGameState('reveal')}
            className={`w-full py-5 bg-slate-800 border text-white font-bold text-xl rounded-lg hover:bg-slate-700 transition-all ${
              gameMode === 'lol' ? 'border-yellow-600/50 shadow-[0_0_15px_rgba(234,179,8,0.2)]' : gameMode === 'clash' ? 'border-blue-600/50 shadow-[0_0_15px_rgba(59,130,246,0.2)]' : gameMode === 'minecraft' ? 'border-green-600/50 shadow-[0_0_15px_rgba(34,197,94,0.2)]' : 'border-purple-600/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
            }`}
          >
            Soy el Jugador {currentPlayer}
          </button>
        </div>
      </div>
    );
  }

  // Pantalla de revelación (Click para ver / Click para ocultar)
  if (gameState === 'reveal') {
    const isImpostor = impostorIndices.includes(currentPlayer);

    const toggleReveal = () => {
      setIsRevealing(!isRevealing);
    };

    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
        {/* Background effects */}
        <div className={`absolute inset-0 opacity-20 pointer-events-none ${isRevealing ? (isImpostor ? 'bg-red-900' : 'bg-blue-900') : 'bg-slate-900'}`}></div>

        <div className="w-full max-w-md z-10 flex flex-col h-full justify-between py-10">
          <div className="text-center">
            <h2 className="text-xl text-slate-400 uppercase tracking-widest mb-2">Identidad Secreta</h2>
            <div className="h-1 w-20 bg-slate-700 mx-auto rounded-full"></div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center">
            {!isRevealing ? (
              <div className="text-center animate-pulse">
                <EyeOff size={80} className="text-slate-600 mx-auto mb-6" />
                <p className="text-slate-400 text-lg font-medium">
                  La identidad está oculta
                </p>
                <p className="text-slate-500 text-sm mt-2">
                  Toca el botón para revelar
                </p>
              </div>
            ) : (
              <div className="text-center animate-in zoom-in duration-200">
                {isImpostor ? (
                  <>
                    <ShieldAlert size={100} className="text-red-500 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
                    <h2 className="text-2xl text-red-300 uppercase tracking-wide mb-2">Tu rol es</h2>
                    <h1 className="text-5xl font-black text-red-500 tracking-tight drop-shadow-lg">IMPOSTOR</h1>
                    <p className="mt-6 text-red-200/80 bg-red-900/30 p-4 rounded-lg border border-red-900/50">
                      No sabes {gameMode === 'lol' ? 'el campeón' : gameMode === 'clash' ? 'la carta' : gameMode === 'minecraft' ? 'el elemento' : 'el elemento'}. <br/>Finge que sí.
                    </p>
                    {hintsEnabled && impostorHints[currentPlayer] && (
                      <div className="mt-4 bg-red-900/20 p-4 rounded-lg border border-red-700/50">
                        <p className="text-xs text-red-300 uppercase tracking-wide mb-2">Tu pista</p>
                        <div className="bg-red-900/30 px-3 py-2 rounded border border-red-800/50 inline-block">
                          <span className="text-red-200 font-bold capitalize">{impostorHints[currentPlayer].category}:</span>
                          <span className="text-red-100 ml-2">{impostorHints[currentPlayer].hint}</span>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {gameMode === 'lol' 
                      ? <Sword size={100} className="text-blue-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)]" />
                      : gameMode === 'clash'
                      ? <Castle size={100} className="text-blue-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)]" />
                      : gameMode === 'minecraft'
                      ? <Lock size={100} className="text-green-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
                      : <Crown size={100} className="text-purple-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
                    }
                    <h2 className="text-2xl text-blue-300 uppercase tracking-wide mb-2">
                      {config.itemLabel} Secreto
                    </h2>
                    <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-200 to-blue-500 tracking-tight drop-shadow-lg">
                      {currentSecretItem}
                    </h1>
                    <p className="mt-6 text-blue-200/80 bg-blue-900/30 p-4 rounded-lg border border-blue-900/50">
                      Encuentra al impostor. <br/>Disimula tu información.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Área de control */}
          <div className="space-y-4 w-full">
             <button
              onClick={toggleReveal}
              className={`w-full py-6 rounded-xl border-2 font-bold text-xl tracking-widest select-none flex items-center justify-center gap-3 outline-none ring-0 focus:ring-0 transition-all transform active:scale-95
                ${isRevealing 
                  ? 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700' 
                  : `bg-gradient-to-r ${gameMode === 'lol' ? 'from-yellow-600 to-yellow-500 border-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.3)]' : gameMode === 'clash' ? 'from-blue-600 to-blue-500 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.3)]' : gameMode === 'minecraft' ? 'from-green-600 to-green-500 border-green-400 shadow-[0_0_20px_rgba(34,197,94,0.3)]' : 'from-purple-600 to-purple-500 border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.3)]'} text-white hover:brightness-110`
                }`}
            >
              {isRevealing ? (
                <>
                  <EyeOff size={24} />
                  OCULTAR ROL
                </>
              ) : (
                <>
                  <Eye size={24} />
                  MOSTRAR ROL
                </>
              )}
            </button>

            <button 
              onClick={nextPlayer}
              disabled={isRevealing} // Evita pasar turno con el rol visible
              className={`w-full py-4 font-semibold uppercase tracking-wider rounded-lg border transition-colors
                ${isRevealing 
                  ? 'bg-slate-900 text-slate-700 border-slate-800 cursor-not-allowed' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
            >
              {currentPlayer >= playerCount ? 'Empezar Partida' : 'Siguiente Jugador'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Pantalla de Juego en curso
  if (gameState === 'playing') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-md space-y-8">
          <div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700 backdrop-blur-sm">
            <h1 className="text-3xl font-bold text-white mb-4 uppercase tracking-widest border-b border-slate-700 pb-4">
              En Curso
            </h1>
            <p className="text-blue-200 text-lg mb-6 leading-relaxed">
              Hagan preguntas por turnos sobre {gameMode === 'lol' ? 'el campeón' : gameMode === 'clash' ? 'la carta' : gameMode === 'minecraft' ? 'el elemento' : 'el elemento'}. <br/>
              <span className="text-sm text-slate-400 block mt-2">
                (Ej: "{gameMode === 'lol' ? '¿Usa maná?' : gameMode === 'clash' ? '¿Ataca aire?' : gameMode === 'minecraft' ? '¿Es un mob?' : 'Pregunta 1'}", "{gameMode === 'lol' ? '¿Es top laner?' : gameMode === 'clash' ? '¿Cuesta 4 de elixir?' : gameMode === 'minecraft' ? '¿Se encuentra en el Nether?' : 'Pregunta 2'}")
              </span>
            </p>
            <div className="flex justify-center space-x-2">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className={`w-3 h-3 rounded-full animate-bounce ${gameMode === 'lol' ? 'bg-yellow-500' : gameMode === 'clash' ? 'bg-blue-500' : gameMode === 'minecraft' ? 'bg-green-500' : 'bg-purple-500'}`} style={{animationDelay: `${i * 0.2}s`}}></div>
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

  // Pantalla Final
  if (gameState === 'finished') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-md animate-fade-in-up">
          <h2 className="text-xl text-slate-400 uppercase tracking-widest mb-8">La partida ha terminado</h2>
          
          <div className={`bg-slate-800 border-2 rounded-xl p-8 shadow-2xl mb-8 relative overflow-hidden ${gameMode === 'lol' ? 'border-yellow-600 shadow-yellow-900/20' : gameMode === 'clash' ? 'border-blue-600 shadow-blue-900/20' : gameMode === 'minecraft' ? 'border-green-600 shadow-green-900/20' : 'border-purple-600 shadow-purple-900/20'}`}>
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-yellow-500/20 rounded-full blur-2xl"></div>
            <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl"></div>
            
            <div className="mb-6">
              <p className={`text-sm uppercase font-bold mb-1 ${gameMode === 'lol' ? 'text-yellow-500' : gameMode === 'clash' ? 'text-red-400' : gameMode === 'minecraft' ? 'text-green-400' : 'text-purple-400'}`}>
                {impostorIndices.length > 1 ? 'Los Impostores eran' : 'El Impostor era'}
              </p>
              <p className="text-4xl font-black text-white">
                {impostorIndices.length > 1 
                  ? impostorIndices.sort((a, b) => a - b).map((idx, i) => (
                      <span key={idx}>
                        JUGADOR {idx}
                        {i < impostorIndices.length - 1 && <span className="text-2xl text-slate-500 mx-2">&</span>}
                      </span>
                    ))
                  : `JUGADOR ${impostorIndices[0]}`
                }
              </p>
            </div>

            <div className="w-full h-px bg-slate-600 my-6"></div>

            <div>
              <p className="text-sm text-blue-400 uppercase font-bold mb-1">
                {config.itemLabel} Correcto
              </p>
              <p className="text-3xl font-bold text-blue-100">{currentSecretItem}</p>
            </div>
          </div>

          <button 
            onClick={resetGame}
            className={`flex items-center justify-center w-full py-4 text-white font-bold uppercase tracking-widest rounded border-b-4 active:border-b-0 active:mt-1 transition-all
              ${gameMode === 'lol' 
                ? 'bg-blue-600 hover:bg-blue-500 border-blue-800' 
                : gameMode === 'clash'
                ? 'bg-red-600 hover:bg-red-500 border-red-800'
                : gameMode === 'minecraft'
                ? 'bg-green-600 hover:bg-green-500 border-green-800'
                : 'bg-purple-600 hover:bg-purple-500 border-purple-800'}`}
          >
            <RotateCcw className="mr-2" size={20} />
            Jugar Otra Vez
          </button>
        </div>
      </div>
    );
  }

  return null;
}