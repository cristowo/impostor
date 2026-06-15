'use client';

import { useState } from 'react';
import {
  LOL_CHAMPION_HINTS,
  LOL_CHAMPION_HINTS_CATEGORIES,
  CLASH_CARD_HINTS,
  CLASH_CARD_HINTS_CATEGORIES,
  MINECRAFT_HINTS,
  MINECRAFT_HINTS_CATEGORIES,
} from '@/lib/words';

export type GameConfig = {
  title: string;
  itemLabel: string;
  list: string[];
  hints: Record<string, string[]>;
};

export type ImpostorHint = { hint: string; category: string };

export function useImpostorGame() {
  const [gameState, setGameState] = useState('setup');
  const [playerCount, setPlayerCount] = useState(4);
  const [impostorCount, setImpostorCount] = useState(1);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [impostorIndices, setImpostorIndices] = useState<number[]>([]);
  const [currentSecretItem, setCurrentSecretItem] = useState('');
  const [isRevealing, setIsRevealing] = useState(false);
  const [gameMode, setGameMode] = useState('lol');
  const [customInput, setCustomInput] = useState('');
  const [customElements, setCustomElements] = useState<string[]>([]);
  const [hintsEnabled, setHintsEnabled] = useState(false);
  const [impostorHints, setImpostorHints] = useState<Record<number, ImpostorHint>>({});
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [customHints, setCustomHints] = useState<Record<string, string[]>>({});
  const [customCategories, setCustomCategories] = useState<Record<string, string[]>>({});
  const [randomImpostors, setRandomImpostors] = useState(false);
  const [minRandomImpostors, setMinRandomImpostors] = useState(1);
  const [maxRandomImpostors, setMaxRandomImpostors] = useState(2);

  const config: GameConfig = (() => {
    if (gameMode === 'lol') return { title: 'Impostor LoL', itemLabel: 'Campeón', list: Object.keys(LOL_CHAMPION_HINTS), hints: LOL_CHAMPION_HINTS };
    if (gameMode === 'clash') return { title: 'Impostor Clash', itemLabel: 'Carta', list: Object.keys(CLASH_CARD_HINTS), hints: CLASH_CARD_HINTS };
    if (gameMode === 'minecraft') return { title: 'Impostor Minecraft', itemLabel: 'Elemento', list: Object.keys(MINECRAFT_HINTS), hints: MINECRAFT_HINTS };
    return { title: 'Impostor Personalizado', itemLabel: 'Elemento', list: customElements, hints: customHints };
  })();

  const startGame = () => {
    const { list } = config;
    if (list.length === 0) {
      alert('Por favor ingresa al menos un elemento');
      return;
    }

    let finalImpostorCount = impostorCount;
    if (randomImpostors) {
      const range = maxRandomImpostors - minRandomImpostors + 1;
      finalImpostorCount = Math.floor(Math.random() * range) + minRandomImpostors;
    }

    if (finalImpostorCount >= playerCount) {
      alert('El número de impostores debe ser menor al número de jugadores');
      return;
    }

    const randomItem = list[Math.floor(Math.random() * list.length)];

    const impostors: number[] = [];
    while (impostors.length < finalImpostorCount) {
      const randomImpostor = Math.floor(Math.random() * playerCount) + 1;
      if (!impostors.includes(randomImpostor)) impostors.push(randomImpostor);
    }

    const hintsMap: Record<number, ImpostorHint> = {};
    if (hintsEnabled) {
      const hints = config.hints[randomItem] as string[] | undefined;
      const categories =
        gameMode === 'lol' ? LOL_CHAMPION_HINTS_CATEGORIES :
        gameMode === 'clash' ? CLASH_CARD_HINTS_CATEGORIES :
        gameMode === 'minecraft' ? MINECRAFT_HINTS_CATEGORIES :
        customCategories;

      if (hints) {
        for (const impostorIndex of impostors) {
          const randomHint = hints[Math.floor(Math.random() * hints.length)];
          let categoryName = '';
          for (const [catKey, catValues] of Object.entries(categories)) {
            if (catValues.includes(randomHint)) { categoryName = catKey; break; }
          }
          hintsMap[impostorIndex] = { hint: randomHint, category: categoryName };
        }
      }
    }

    setCurrentSecretItem(randomItem);
    setImpostorIndices(impostors);
    setImpostorHints(hintsMap);
    setCurrentPlayer(1);
    setGameState('pass');
  };

  const handleCustomInput = (value: string) => {
    setCustomInput(value);
    try {
      const parsed = JSON.parse(value);
      if (parsed.elementos && Array.isArray(parsed.elementos)) {
        setCustomElements(parsed.elementos);
        setCustomHints(parsed.pistas || {});
        setCustomCategories(parsed.categorias || {});
        return;
      }
    } catch {
      // not JSON, process as CSV
    }
    const elements = value.split(',').map(item => item.trim()).filter(item => item.length > 0);
    setCustomElements(elements);
    setCustomHints({});
    setCustomCategories({});
  };

  const nextPlayer = () => {
    if (currentPlayer >= playerCount) {
      setGameState('playing');
    } else {
      setCurrentPlayer(prev => prev + 1);
      setGameState('pass');
    }
    setIsRevealing(false);
  };

  const resetGame = () => {
    setGameState('setup');
    setImpostorIndices([]);
    setCurrentSecretItem('');
    setCurrentPlayer(1);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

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
    }
    return `Dame una lista de elementos sobre [TU TEMA] para un juego de impostores.
Solo necesito los nombres separados por comas.

Ejemplo con frutas:
Manzana, Plátano, Fresa, Naranja, Uva, Sandía, Melón, Piña`;
  };

  return {
    gameState, setGameState,
    gameMode, setGameMode,
    playerCount, setPlayerCount,
    impostorCount, setImpostorCount,
    currentPlayer,
    impostorIndices,
    currentSecretItem,
    isRevealing, setIsRevealing,
    randomImpostors, setRandomImpostors,
    minRandomImpostors, setMinRandomImpostors,
    maxRandomImpostors, setMaxRandomImpostors,
    hintsEnabled, setHintsEnabled,
    customInput, customElements, customHints,
    showHelpModal, setShowHelpModal,
    impostorHints,
    config,
    startGame, handleCustomInput, nextPlayer, resetGame,
    copyToClipboard, getAIExample,
  };
}

export type ImpostorGame = ReturnType<typeof useImpostorGame>;
