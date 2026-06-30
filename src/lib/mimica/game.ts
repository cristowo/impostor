export type Category = 'objeto' | 'accion' | 'dificil' | 'varios' | 'todos';
export type TeamColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'pink';
export type GamePhase = 'rolling' | 'acting' | 'won';
export type StartSide = 'red' | 'yellow';
export type GameMode = 'clasico' | 'frenetico';

export interface Team {
  id: string;
  name: string;
  colorKey: TeamColor;
  position: number; // 0 = not yet on the board, 1..PATH_LENGTH = square index
}

export interface GameState {
  teams: Team[];
  currentTeamIndex: number;
  phase: GamePhase;
  mode: GameMode;
  diceResult: number | null;
  targetPosition: number | null;
  winnerId: string | null;
  config: {
    timePerRound: number;
    startFrom: StartSide;
  };
}

export const TEAM_COLORS: Record<TeamColor, { bg: string; border: string; text: string; piece: string }> = {
  red:    { bg: 'bg-red-600',    border: 'border-red-500',    text: 'text-red-400',    piece: '#ef4444' },
  blue:   { bg: 'bg-blue-600',   border: 'border-blue-500',   text: 'text-blue-400',   piece: '#3b82f6' },
  green:  { bg: 'bg-green-600',  border: 'border-green-500',  text: 'text-green-400',  piece: '#22c55e' },
  yellow: { bg: 'bg-yellow-500', border: 'border-yellow-400', text: 'text-yellow-400', piece: '#eab308' },
  purple: { bg: 'bg-purple-600', border: 'border-purple-500', text: 'text-purple-400', piece: '#a855f7' },
  pink:   { bg: 'bg-pink-600',   border: 'border-pink-500',   text: 'text-pink-400',   piece: '#ec4899' },
};

export const CATEGORY_STYLES: Record<Category, { bg: string; text: string; label: string; description: string; emoji: string }> = {
  varios:  { bg: 'bg-yellow-400', text: 'text-gray-900', label: 'Persona, animal o lugar', description: 'Persona, animal o lugar.', emoji: '🧍' },
  objeto:  { bg: 'bg-green-600',  text: 'text-white',    label: 'Objeto',                  description: 'Cosas que pueden ser tocadas o vistas.', emoji: '📦' },
  accion:  { bg: 'bg-gray-500',   text: 'text-white',    label: 'Acción',                  description: 'Verbos y situaciones.', emoji: '🏃' },
  dificil: { bg: 'bg-orange-600', text: 'text-white',    label: 'Dificultad',              description: 'Palabras con mayor grado de dificultad.', emoji: '🧠' },
  todos:   { bg: 'bg-cyan-400',   text: 'text-gray-900', label: 'Todos juegan',            description: 'Aquí se encuentran todo tipo de palabras.', emoji: '👥' },
};

export const CATEGORIES: Category[] = ['varios', 'objeto', 'accion', 'dificil', 'todos'];

// Variantes visuales del tablero. Las casillas siempre usan CATEGORY_STYLES
// (colores vivos, igual que las cartas); el tema solo cambia las superficies.
export type BoardTheme = 'dark' | 'light' | 'card';

export interface BoardThemeStyle {
  page: string;
  text: string;
  textMuted: string;
  border: string;
  emptyCell: string;
  legend: string;
  track: string;
  btnGhost: string;
  chip: string;
}

export const BOARD_THEMES: Record<BoardTheme, BoardThemeStyle> = {
  dark: {
    page: 'bg-gray-950',
    text: 'text-white',
    textMuted: 'text-gray-400',
    border: 'border-gray-800',
    emptyCell: 'bg-gray-900',
    legend: 'bg-gray-900/60',
    track: 'bg-gray-800',
    btnGhost: 'bg-gray-800 hover:bg-gray-700 border-gray-700 text-gray-200',
    chip: 'bg-gray-800 border-gray-700 text-white',
  },
  light: {
    page: 'bg-stone-100',
    text: 'text-gray-900',
    textMuted: 'text-gray-500',
    border: 'border-gray-300',
    emptyCell: 'bg-gray-200',
    legend: 'bg-white',
    track: 'bg-gray-200',
    btnGhost: 'bg-white hover:bg-gray-100 border-gray-300 text-gray-700',
    chip: 'bg-white border-gray-300 text-gray-900',
  },
  // Mismo degradado que el reverso de las cartas (ver CardBack).
  card: {
    page: 'bg-gradient-to-br from-orange-700 to-orange-950',
    text: 'text-white',
    textMuted: 'text-orange-200/80',
    border: 'border-orange-800/60',
    emptyCell: 'bg-orange-950/50',
    legend: 'bg-orange-950/40',
    track: 'bg-orange-950/50',
    btnGhost: 'bg-orange-950/40 hover:bg-orange-950/60 border-orange-700/60 text-orange-50',
    chip: 'bg-orange-950/50 border-orange-700/60 text-orange-50',
  },
};

// 13x13 visual grid (rows/cols 0-12). Path cells are the colored squares from
// the board art; every other cell is rendered empty/black.
export const GRID_SIZE = 13;

type ColorLetter = 'B' | 'N' | 'G' | 'R' | 'Y';

const COLOR_TO_CATEGORY: Record<ColorLetter, Category> = {
  B: 'objeto',
  N: 'accion',
  G: 'dificil',
  R: 'varios',
  Y: 'todos',
};

// Traced from the board art: a single winding path of 55 squares with two
// loose ends — the red square (7,3) and the yellow square (5,3) on the left
// side. Order goes red-end -> yellow-end.
const RAW_PATH: [number, number, ColorLetter][] = [
  [7, 3, 'R'], [7, 2, 'G'], [7, 1, 'N'], [8, 1, 'B'], [9, 1, 'Y'],
  [10, 1, 'R'], [11, 1, 'G'], [11, 2, 'N'], [11, 3, 'B'], [11, 4, 'Y'],
  [11, 5, 'R'], [10, 5, 'G'], [9, 5, 'N'], [9, 6, 'B'], [9, 7, 'Y'],
  [10, 7, 'R'], [11, 7, 'G'], [11, 8, 'N'], [11, 9, 'B'], [11, 10, 'Y'],
  [11, 11, 'R'], [10, 11, 'G'], [9, 11, 'N'], [8, 11, 'B'], [7, 11, 'Y'],
  [7, 10, 'R'], [7, 9, 'G'], [6, 9, 'N'], [5, 9, 'B'], [5, 10, 'Y'],
  [5, 11, 'R'], [4, 11, 'G'], [3, 11, 'N'], [2, 11, 'B'], [1, 11, 'Y'],
  [1, 10, 'R'], [1, 9, 'G'], [1, 8, 'N'], [1, 7, 'B'], [2, 7, 'Y'],
  [3, 7, 'R'], [3, 6, 'G'], [3, 5, 'N'], [2, 5, 'B'], [1, 5, 'Y'],
  [1, 4, 'R'], [1, 3, 'G'], [1, 2, 'N'], [1, 1, 'B'], [2, 1, 'Y'],
  [3, 1, 'R'], [4, 1, 'G'], [5, 1, 'N'], [5, 2, 'B'], [5, 3, 'Y'],
];

export interface PathCell {
  row: number;
  col: number;
  category: Category;
}

const PATH_FROM_RED: PathCell[] = RAW_PATH.map(([row, col, color]) => ({
  row,
  col,
  category: COLOR_TO_CATEGORY[color],
}));

export const PATH_LENGTH = PATH_FROM_RED.length; // 55

export function getPath(startFrom: StartSide): PathCell[] {
  return startFrom === 'red' ? PATH_FROM_RED : [...PATH_FROM_RED].reverse();
}

export function rollDice(): number {
  return Math.floor(Math.random() * 6) + 1;
}

/**
 * Step-by-step squares visited when moving `dice` pips from `start`.
 * With `bounce` (Frenético mode), overshooting the last square reflects the
 * remaining pips backwards instead of clamping — e.g. from square 54 with a
 * 4: advances to 55, then bounces back to 54, 53, 52.
 */
export function computeMoveSteps(start: number, dice: number, pathLength: number, bounce: boolean): number[] {
  const steps: number[] = [];
  let pos = start;
  let dir = 1;

  for (let i = 0; i < dice; i++) {
    if (!bounce && pos >= pathLength) {
      steps.push(pathLength);
      continue;
    }
    pos += dir;
    if (bounce) {
      if (pos > pathLength) {
        pos = pathLength - (pos - pathLength);
        dir = -1;
      } else if (pos < 1) {
        pos = 1 + (1 - pos);
        dir = 1;
      }
    } else if (pos > pathLength) {
      pos = pathLength;
    }
    steps.push(pos);
  }

  return steps;
}
