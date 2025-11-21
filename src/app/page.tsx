'use client';

import React, { useState } from 'react';
import { Sword, Users, Eye, EyeOff, RotateCcw, ShieldAlert, Crown, Lock, Castle } from 'lucide-react';

const LOL_CHAMPIONS = [
  "Aatrox", "Ahri", "Akali", "Alistar", "Amumu", "Anivia", "Annie", "Aphelios", "Ashe", "Aurelion Sol",
  "Azir", "Bard", "Bel'Veth", "Blitzcrank", "Brand", "Braum", "Briar", "Caitlyn", "Camille", "Cassiopeia",
  "Cho'Gath", "Corki", "Darius", "Diana", "Dr. Mundo", "Draven", "Ekko", "Elise", "Evelynn", "Ezreal",
  "Fiddlesticks", "Fiora", "Fizz", "Galio", "Gangplank", "Garen", "Gnar", "Gragas", "Graves", "Gwen",
  "Hecarim", "Heimerdinger", "Hwei", "Illaoi", "Irelia", "Ivern", "Janna", "Jarvan IV", "Jax", "Jayce",
  "Jhin", "Jinx", "K'Sante", "Kai'Sa", "Kalista", "Karma", "Karthus", "Kassadin", "Katarina", "Kayle",
  "Kayn", "Kennen", "Kha'Zix", "Kindred", "Kled", "Kog'Maw", "LeBlanc", "Lee Sin", "Leona", "Lillia",
  "Lissandra", "Lucian", "Lulu", "Lux", "Malphite", "Malzahar", "Maokai", "Master Yi", "Milio", "Miss Fortune",
  "Mordekaiser", "Morgana", "Naafiri", "Nami", "Nasus", "Nautilus", "Neeko", "Nidalee", "Nilah", "Nocturne",
  "Nunu & Willump", "Olaf", "Orianna", "Ornn", "Pantheon", "Poppy", "Pyke", "Qiyana", "Quinn", "Rakan",
  "Rammus", "Rek'Sai", "Rell", "Renata Glasc", "Renekton", "Rengar", "Riven", "Rumble", "Ryze", "Samira",
  "Sejuani", "Senna", "Seraphine", "Sett", "Shaco", "Shen", "Shyvana", "Singed", "Sion", "Sivir",
  "Skarner", "Smolder", "Sona", "Soraka", "Swain", "Sylas", "Syndra", "Tahm Kench", "Taliyah", "Talon",
  "Taric", "Teemo", "Thresh", "Tristana", "Trundle", "Tryndamere", "Twisted Fate", "Twitch", "Udyr", "Urgot",
  "Varus", "Vayne", "Veigar", "Vel'Koz", "Vex", "Vi", "Viego", "Viktor", "Vladimir", "Volibear", "Warwick",
  "Wukong", "Xayah", "Xerath", "Xin Zhao", "Yasuo", "Yone", "Yorick", "Yuumi", "Zac", "Zed", "Zeri",
  "Ziggs", "Zilean", "Zoe", "Zyra"
];

const CLASH_CARDS = [
  "Esqueletos", "Espíritu de Hielo", "Duendes", "Duendes con Lanza", "Murciélagos", "Zap", "Bola de Nieve",
  "Arqueras", "Caballero", "Esbirros", "Cañón", "Flechas", "Descarga", "Bombardero",
  "Gigante", "Mosquetera", "Mini P.E.K.K.A", "Montapuercos", "Valkiria", "Mago", "Torre Infernal",
  "Cohete", "Bárbaros", "Horda de Esbirros", "Recolector de Elixir", 
  "Gólem", "P.E.K.K.A", "Príncipe", "Bruja", "Globo Bombástico", "Ballesta", "Esqueleto Gigante", "Rayo",
  "Ejército de Esqueletos", "Barril de Duendes", "Bebé Dragón", "Príncipe Oscuro", "Guardias", "Tornado", "Clon",
  "Mago de Hielo", "Princesa", "Minero", "Chispitas", "Sabueso de Lava", "Leñador", "Dragón Infernal", 
  "Mago Eléctrico", "Cementerio", "Bandida", "Fantasma Real", "Megacaballero", "Arquero Mágico", "Madre Bruja",
  "Rey Esqueleto", "Reina Arquera", "El Monje", "Fénix", "Gran Minero", "Principito", "Duende Gigante", 
  "Lanzafuegos", "Sanadora Guerrera", "Dragones Esqueleto", "Electrocutadores", "Zappies", "Máquina Voladora",
  "Montacarneros", "Pescador", "Cazador", "Verdugo", "Lanzarrocas", "Cañón con Ruedas", "Gólem de Hielo"
];

export default function App() {
  // Estados del juego: 'setup', 'pass', 'reveal', 'playing', 'finished'
  const [gameState, setGameState] = useState('setup');
  const [playerCount, setPlayerCount] = useState(4);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [impostorIndex, setImpostorIndex] = useState<number | null>(null);
  const [currentSecretItem, setCurrentSecretItem] = useState('');
  const [isRevealing, setIsRevealing] = useState(false);
  
  // Nuevo estado para elegir el modo de juego
  const [gameMode, setGameMode] = useState('lol'); // 'lol' o 'clash'

  // Configuración dinámica según el modo
  const getGameConfig = () => {
    return gameMode === 'lol' 
      ? { title: 'Impostor LoL', itemLabel: 'Campeón', list: LOL_CHAMPIONS, icon: <Sword size={48} className="text-yellow-500" /> }
      : { title: 'Impostor Clash', itemLabel: 'Carta', list: CLASH_CARDS, icon: <Castle size={48} className="text-blue-400" /> };
  };

  const config = getGameConfig();

  // Iniciar el juego
  const startGame = () => {
    const list = config.list;
    const randomItem = list[Math.floor(Math.random() * list.length)];
    const randomImpostor = Math.floor(Math.random() * playerCount) + 1;
    
    setCurrentSecretItem(randomItem);
    setImpostorIndex(randomImpostor);
    setCurrentPlayer(1);
    setGameState('pass');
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
    setImpostorIndex(null);
    setCurrentSecretItem('');
    setCurrentPlayer(1);
  };

  // Renderizado de la pantalla de Configuración
  if (gameState === 'setup') {
    return (
      <div className="min-h-screen bg-slate-900 text-blue-100 flex flex-col items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-slate-800 border-2 border-slate-600 rounded-xl shadow-2xl shadow-blue-900/50 p-8 relative overflow-hidden">
          <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${gameMode === 'lol' ? 'from-blue-900 via-yellow-500 to-blue-900' : 'from-blue-900 via-red-500 to-blue-900'}`}></div>
          
          <div className="flex justify-center mb-6">
            <div className={`p-4 bg-slate-900 rounded-full border shadow-lg transition-colors duration-300 ${gameMode === 'lol' ? 'border-yellow-600/50 shadow-yellow-500/20' : 'border-red-600/50 shadow-red-500/20'}`}>
              {config.icon}
            </div>
          </div>

          <h1 className="text-4xl font-bold text-center mb-2 text-white uppercase tracking-wider">
            {config.title}
          </h1>
          <p className="text-center text-blue-300 mb-8 text-sm">
            Encuentra al que no conoce {gameMode === 'lol' ? 'al campeón' : 'la carta'}
          </p>

          <div className="space-y-6">
            {/* Selector de Juego */}
            <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-700">
              <button
                onClick={() => setGameMode('lol')}
                className={`flex-1 py-3 rounded-md font-bold text-sm uppercase tracking-wide transition-all ${
                  gameMode === 'lol' 
                    ? 'bg-yellow-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                LoL
              </button>
              <button
                onClick={() => setGameMode('clash')}
                className={`flex-1 py-3 rounded-md font-bold text-sm uppercase tracking-wide transition-all ${
                  gameMode === 'clash' 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Clash Royale
              </button>
            </div>

            {/* Selector de Jugadores */}
            <div className="flex flex-col space-y-2">
              <label className="text-blue-200 font-semibold uppercase text-xs tracking-widest">Número de Jugadores</label>
              <div className="flex items-center justify-between bg-slate-900 rounded-lg p-2 border border-slate-700">
                <button 
                  onClick={() => setPlayerCount(Math.max(3, playerCount - 1))}
                  className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors"
                >
                  -
                </button>
                <span className="text-3xl font-bold text-white">{playerCount}</span>
                <button 
                  onClick={() => setPlayerCount(Math.min(20, playerCount + 1))}
                  className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-600 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <button 
              onClick={startGame}
              className={`w-full py-4 font-bold text-lg uppercase tracking-widest rounded border shadow-lg transition-all transform active:scale-95 text-white
                ${gameMode === 'lol' 
                  ? 'bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 border-blue-400 shadow-blue-900/50'
                  : 'bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 border-red-400 shadow-red-900/50'
                }`}
            >
              Iniciar Partida
            </button>
          </div>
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
            gameMode === 'lol' ? 'from-yellow-200 to-yellow-600' : 'from-blue-200 to-blue-600'
          }`}>
            JUGADOR {currentPlayer}
          </h1>
          
          <button 
            onClick={() => setGameState('reveal')}
            className={`w-full py-5 bg-slate-800 border text-white font-bold text-xl rounded-lg hover:bg-slate-700 transition-all ${
              gameMode === 'lol' ? 'border-yellow-600/50 shadow-[0_0_15px_rgba(234,179,8,0.2)]' : 'border-blue-600/50 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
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
    const isImpostor = currentPlayer === impostorIndex;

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
                      No sabes {gameMode === 'lol' ? 'el campeón' : 'la carta'}. <br/>Finge que sí.
                    </p>
                  </>
                ) : (
                  <>
                    {gameMode === 'lol' 
                      ? <Sword size={100} className="text-blue-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)]" />
                      : <Castle size={100} className="text-blue-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)]" />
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
                  : `bg-gradient-to-r ${gameMode === 'lol' ? 'from-yellow-600 to-yellow-500 border-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.3)]' : 'from-blue-600 to-blue-500 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.3)]'} text-white hover:brightness-110`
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
              Hagan preguntas por turnos sobre {gameMode === 'lol' ? 'el campeón' : 'la carta'}. <br/>
              <span className="text-sm text-slate-400 block mt-2">
                (Ej: "{gameMode === 'lol' ? '¿Usa maná?' : '¿Ataca aire?'}", "{gameMode === 'lol' ? '¿Es top laner?' : '¿Cuesta 4 de elixir?'}")
              </span>
            </p>
            <div className="flex justify-center space-x-2">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className={`w-3 h-3 rounded-full animate-bounce ${gameMode === 'lol' ? 'bg-yellow-500' : 'bg-blue-500'}`} style={{animationDelay: `${i * 0.2}s`}}></div>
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
          
          <div className={`bg-slate-800 border-2 rounded-xl p-8 shadow-2xl mb-8 relative overflow-hidden ${gameMode === 'lol' ? 'border-yellow-600 shadow-yellow-900/20' : 'border-blue-600 shadow-blue-900/20'}`}>
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-yellow-500/20 rounded-full blur-2xl"></div>
            <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl"></div>
            
            <div className="mb-6">
              <p className={`text-sm uppercase font-bold mb-1 ${gameMode === 'lol' ? 'text-yellow-500' : 'text-red-400'}`}>El Impostor era</p>
              <p className="text-4xl font-black text-white">JUGADOR {impostorIndex}</p>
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
                : 'bg-red-600 hover:bg-red-500 border-red-800'}`}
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