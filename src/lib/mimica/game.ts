export type Category = 'objeto' | 'accion' | 'dificil' | 'varios' | 'todos' | 'inicio' | 'meta';
export type TeamColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'pink';
export type GamePhase = 'rolling' | 'playing' | 'result' | 'won';

export interface Team {
  id: string;
  name: string;
  colorKey: TeamColor;
  position: number;
}

export interface GameState {
  teams: Team[];
  currentTeamIndex: number;
  phase: GamePhase;
  diceResult: number | null;
  winnerId: string | null;
  config: {
    timePerRound: number;
  };
}

export interface RoundInfo {
  teamId: string;
  category: Category;
  timeLimit: number;
  word: string | null;
  diceResult: number;
  targetPosition: number;
}

export interface RoundResult {
  success: boolean;
}

export const TEAM_COLORS: Record<TeamColor, { bg: string; border: string; text: string; piece: string }> = {
  red:    { bg: 'bg-red-600',    border: 'border-red-500',    text: 'text-red-400',    piece: '#ef4444' },
  blue:   { bg: 'bg-blue-600',   border: 'border-blue-500',   text: 'text-blue-400',   piece: '#3b82f6' },
  green:  { bg: 'bg-green-600',  border: 'border-green-500',  text: 'text-green-400',  piece: '#22c55e' },
  yellow: { bg: 'bg-yellow-500', border: 'border-yellow-400', text: 'text-yellow-400', piece: '#eab308' },
  purple: { bg: 'bg-purple-600', border: 'border-purple-500', text: 'text-purple-400', piece: '#a855f7' },
  pink:   { bg: 'bg-pink-600',   border: 'border-pink-500',   text: 'text-pink-400',   piece: '#ec4899' },
};

// 6 cols × 9 rows = 54 squares (0 = inicio, 53 = meta)
export const BOARD_COLS = 6;
export const BOARD_ROWS = 9;
export const BOARD_SIZE = BOARD_COLS * BOARD_ROWS;

export const SQUARE_CATEGORIES: Category[] = (() => {
  const cats: Category[] = new Array(BOARD_SIZE).fill('varios');
  cats[0] = 'inicio';
  cats[BOARD_SIZE - 1] = 'meta';

  const pattern: Category[] = ['objeto', 'accion', 'dificil', 'varios', 'todos'];
  for (let i = 1; i < BOARD_SIZE - 1; i++) {
    cats[i] = pattern[(i - 1) % pattern.length];
  }
  return cats;
})();

export const CATEGORY_STYLES: Record<Category, { bg: string; label: string; emoji: string }> = {
  inicio:  { bg: 'bg-gray-600',   label: 'Inicio',   emoji: '🏁' },
  objeto:  { bg: 'bg-yellow-600', label: 'Objeto',   emoji: '📦' },
  accion:  { bg: 'bg-orange-600', label: 'Acción',   emoji: '🏃' },
  dificil: { bg: 'bg-green-700',  label: 'Difícil',  emoji: '🧠' },
  varios:  { bg: 'bg-red-700',    label: 'Varios',   emoji: '🎲' },
  todos:   { bg: 'bg-blue-600',   label: 'Todos',    emoji: '👥' },
  meta:    { bg: 'bg-amber-500',  label: '¡META!',   emoji: '🏆' },
};

/** Convert linear index → (row, col) in the serpentine grid */
export function getGridPosition(idx: number): { row: number; col: number } {
  const row = Math.floor(idx / BOARD_COLS);
  const col = row % 2 === 0 ? idx % BOARD_COLS : BOARD_COLS - 1 - (idx % BOARD_COLS);
  return { row, col };
}

/** Convert (row, col) → linear square index */
export function getSquareAtCell(row: number, col: number): number {
  return row % 2 === 0 ? row * BOARD_COLS + col : row * BOARD_COLS + (BOARD_COLS - 1 - col);
}

export function rollDice(): number {
  return Math.floor(Math.random() * 6) + 1;
}
