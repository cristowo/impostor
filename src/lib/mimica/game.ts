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
    boardId: string;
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
  /** Superficie de la mesa que enmarca la cuadrícula. */
  boardSurface: string;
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
    boardSurface: 'bg-[#0f1520]',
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
    boardSurface: 'bg-[#e7e0d0]',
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
    boardSurface: 'bg-orange-950/60',
    legend: 'bg-orange-950/40',
    track: 'bg-orange-950/50',
    btnGhost: 'bg-orange-950/40 hover:bg-orange-950/60 border-orange-700/60 text-orange-50',
    chip: 'bg-orange-950/50 border-orange-700/60 text-orange-50',
  },
};

type ColorLetter = 'B' | 'N' | 'G' | 'R' | 'Y';

const COLOR_TO_CATEGORY: Record<ColorLetter, Category> = {
  B: 'objeto',
  N: 'accion',
  G: 'dificil',
  R: 'varios',
  Y: 'todos',
};

export interface PathCell {
  row: number;
  col: number;
  category: Category;
}

function buildPath(raw: [number, number, ColorLetter][]): PathCell[] {
  return raw.map(([row, col, color]) => ({ row, col, category: COLOR_TO_CATEGORY[color] }));
}

// Un tablero: grilla NxN + camino de casillas (orden: extremo rojo -> amarillo).
// Toda la lógica de juego trabaja sobre esta forma, así que otro tablero es
// solo otra `path` + `gridSize`.
export interface BoardDef {
  id: string;
  name: string;
  gridSize: number;
  path: PathCell[];
}

// Serpentina 13×13: camino sinuoso de 55 casillas con dos extremos sueltos
// — el rojo (7,3) y el amarillo (5,3) al costado izquierdo.
const SERPENTINA_RAW: [number, number, ColorLetter][] = [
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

// --- Tableros trazados desde una grilla de emojis (🟨 = casilla, resto = vacío) ---
const PATH_CYCLE: Category[] = ['varios', 'objeto', 'accion', 'dificil', 'todos'];

// Convierte la grilla en un camino ordenado. Asume un único camino simple
// (cada casilla con ≤2 vecinas y exactamente 2 extremos); las categorías se
// ciclan a lo largo del recorrido.
function traceBoard(grid: string): PathCell[] {
  const rows = grid.trim().split('\n').map((r) => [...r]);
  const H = rows.length;
  const W = rows[0].length;
  const isP = (r: number, c: number) => r >= 0 && r < H && c >= 0 && c < W && rows[r][c] === '🟨';
  const nb = (r: number, c: number) =>
    ([[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]] as [number, number][]).filter(([a, b]) => isP(a, b));

  const cells: [number, number][] = [];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (isP(r, c)) cells.push([r, c]);
  const start = cells.find(([r, c]) => nb(r, c).length === 1) ?? cells[0];

  const visited = new Set<string>();
  const key = (r: number, c: number) => `${r},${c}`;
  const order: PathCell[] = [];
  let cur: [number, number] | undefined = start;
  let i = 0;
  while (cur) {
    const r: number = cur[0];
    const c: number = cur[1];
    visited.add(key(r, c));
    order.push({ row: r, col: c, category: PATH_CYCLE[i % PATH_CYCLE.length] });
    i++;
    const next: [number, number] | undefined = nb(r, c).find(([a, b]) => !visited.has(key(a, b)));
    cur = next;
  }
  return order;
}

const GRID_LABERINTO = `🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥
🟥🟨🟨🟨🟨🟨🟥🟨🟨🟨🟨🟨🟥
🟥🟨🟥🟥🟥🟨🟥🟨🟥🟥🟥🟨🟥
🟥🟨🟨🟨🟥🟨🟥🟨🟥🟨🟨🟨🟥
🟥🟥🟥🟨🟥🟨🟥🟨🟥🟨🟥🟥🟥
🟥🟨🟨🟨🟥🟨🟥🟨🟥🟨🟨🟨🟥
🟥🟨🟥🟥🟥🟥🟥🟥🟥🟥🟥🟨🟥
🟥🟨🟨🟨🟥🟨🟨🟨🟥🟨🟨🟨🟥
🟥🟥🟥🟨🟥🟨🟥🟨🟥🟨🟥🟥🟥
🟥🟨🟨🟨🟥🟨🟥🟨🟥🟨🟨🟨🟥
🟥🟨🟥🟥🟥🟨🟥🟨🟥🟥🟥🟨🟥
🟥🟨🟨🟨🟨🟨🟥🟨🟨🟨🟨🟨🟥
🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥`;

const GRID_ESPIRAL = `🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥
🟥🟨🟥🟨🟨🟨🟨🟨🟨🟨🟨🟨🟥
🟥🟨🟥🟨🟥🟥🟥🟥🟥🟥🟥🟨🟥
🟥🟨🟥🟨🟥🟨🟨🟨🟨🟨🟥🟨🟥
🟥🟨🟥🟨🟥🟨🟥🟥🟥🟨🟥🟨🟥
🟥🟨🟥🟨🟥🟨🟥🟨🟥🟨🟥🟨🟥
🟥🟨🟥🟨🟥🟨🟥🟨🟥🟨🟥🟨🟥
🟥🟨🟥🟨🟥🟨🟨🟨🟥🟨🟥🟨🟥
🟥🟨🟥🟨🟥🟥🟥🟥🟥🟨🟥🟨🟥
🟥🟨🟥🟨🟨🟨🟨🟨🟨🟨🟥🟨🟥
🟥🟨🟥🟥🟥🟥🟥🟥🟥🟥🟥🟨🟥
🟥🟨🟨🟨🟨🟨🟨🟨🟨🟨🟨🟨🟥
🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥`;

const GRID_ROMBO = `🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥
🟥🟥🟥🟨🟨🟨🟨🟨🟨🟨🟥🟥🟥
🟥🟥🟨🟨🟥🟥🟥🟥🟥🟨🟨🟥🟥
🟥🟨🟨🟥🟥🟨🟥🟨🟥🟥🟨🟨🟥
🟥🟨🟥🟥🟨🟨🟥🟨🟨🟥🟥🟨🟥
🟥🟨🟥🟨🟨🟥🟥🟥🟨🟨🟥🟨🟥
🟥🟨🟥🟨🟥🟥🟥🟥🟥🟨🟥🟨🟥
🟥🟨🟥🟨🟨🟥🟥🟥🟨🟨🟥🟨🟥
🟥🟨🟥🟥🟨🟨🟥🟨🟨🟥🟥🟨🟥
🟥🟨🟨🟥🟥🟨🟥🟨🟥🟥🟨🟨🟥
🟥🟥🟨🟨🟥🟨🟥🟨🟥🟨🟨🟥🟥
🟥🟥🟥🟨🟨🟨🟥🟨🟨🟨🟥🟥🟥
🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥`;

const GRID_DIAMANTE = `🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥
🟥🟥🟨🟨🟨🟥🟥🟥🟨🟨🟨🟥🟥
🟥🟨🟨🟥🟨🟥🟥🟥🟨🟥🟨🟨🟥
🟥🟨🟥🟥🟨🟨🟥🟨🟨🟥🟥🟨🟥
🟥🟨🟨🟥🟥🟨🟥🟨🟥🟥🟨🟨🟥
🟥🟥🟨🟨🟥🟨🟥🟨🟥🟨🟨🟥🟥
🟥🟥🟥🟨🟥🟥🟥🟥🟥🟨🟥🟥🟥
🟥🟥🟨🟨🟥🟨🟨🟨🟥🟨🟨🟥🟥
🟥🟨🟨🟥🟥🟨🟥🟨🟥🟥🟨🟨🟥
🟥🟨🟥🟥🟥🟨🟥🟨🟥🟥🟥🟨🟥
🟥🟨🟨🟥🟨🟨🟥🟨🟨🟥🟨🟨🟥
🟥🟥🟨🟨🟨🟥🟥🟥🟨🟨🟨🟥🟥
🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥🟥`;

export const BOARDS: Record<string, BoardDef> = {
  serpentina: { id: 'serpentina', name: 'Serpentina', gridSize: 13, path: buildPath(SERPENTINA_RAW) },
  laberinto: { id: 'laberinto', name: 'Laberinto', gridSize: 13, path: traceBoard(GRID_LABERINTO) },
  espiral: { id: 'espiral', name: 'Espiral', gridSize: 13, path: traceBoard(GRID_ESPIRAL) },
  rombo: { id: 'rombo', name: 'Rombo', gridSize: 13, path: traceBoard(GRID_ROMBO) },
  diamante: { id: 'diamante', name: 'Diamante', gridSize: 13, path: traceBoard(GRID_DIAMANTE) },
};

export const BOARD_IDS = Object.keys(BOARDS);
export const DEFAULT_BOARD_ID = 'serpentina';

export function getBoard(id: string | undefined): BoardDef {
  return (id ? BOARDS[id] : undefined) ?? BOARDS[DEFAULT_BOARD_ID];
}

export function getPath(board: BoardDef, startFrom: StartSide): PathCell[] {
  return startFrom === 'red' ? board.path : [...board.path].reverse();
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
