'use client';

import { useImpostorGame } from './hooks/useImpostorGame';
import { SetupScreen } from './SetupScreen';
import { PassScreen } from './PassScreen';
import { RevealScreen } from './RevealScreen';
import { PlayingScreen } from './PlayingScreen';
import { FinishedScreen } from './FinishedScreen';

export default function ImpostorPage() {
  const game = useImpostorGame();

  if (game.gameState === 'setup') return <SetupScreen game={game} />;
  if (game.gameState === 'pass') return <PassScreen game={game} />;
  if (game.gameState === 'reveal') return <RevealScreen game={game} />;
  if (game.gameState === 'playing') return <PlayingScreen game={game} />;
  if (game.gameState === 'finished') return <FinishedScreen game={game} />;
  return null;
}
