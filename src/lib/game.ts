import { randomUUID } from 'crypto';

// ─── Types ────────────────────────────────────────────────────────────────────

export type Player = {
  id: string;
  name: string;
  score: number;
  isAdmin: boolean;
};

export type HintReveal = {
  revealAt: number; // ms timestamp
  pattern: string;  // display string e.g. "_ _ _ u _"
};

export type CurrentRound = {
  number: number;
  drawerId: string;
  word: string;        // only used server-side, stripped before sending to clients
  startedAt: number;   // ms timestamp
  totalTime: number;   // seconds
  guessedBy: string[]; // player IDs who guessed correctly
  basePattern: string; // initial pattern e.g. "_ _ _ _ _"
  hint1: HintReveal;
  hint2: HintReveal;
};

export type Room = {
  roomId: string;
  adminId: string;
  gameMode: 'lol' | 'clash' | 'minecraft';
  status: 'waiting' | 'playing' | 'finished';
  config: {
    rounds: number;       // full cycles (each player draws once per cycle)
    timePerRound: number; // seconds
  };
  players: Player[];
  currentRound: CurrentRound | null;
  drawerQueue: string[];   // player IDs remaining in current cycle
  completedRounds: number; // completed full cycles
  usedWords: string[];
  createdAt: number;
};

// ─── ID generation ────────────────────────────────────────────────────────────

const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous chars

export function generateRoomId(): string {
  return Array.from({ length: 6 }, () =>
    ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)]
  ).join('');
}

export function generatePlayerId(): string {
  return randomUUID();
}

// ─── Pattern helpers ──────────────────────────────────────────────────────────

function wordToPatternArray(word: string): string[] {
  return word.split('').map(c => (c === ' ' ? ' ' : '_'));
}

function getHiddenIndices(pattern: string[]): number[] {
  return pattern.reduce<number[]>((acc, c, i) => {
    if (c === '_') acc.push(i);
    return acc;
  }, []);
}

function revealOneLetter(word: string, pattern: string[]): string[] {
  const hidden = getHiddenIndices(pattern);
  if (hidden.length === 0) return [...pattern];
  const idx = hidden[Math.floor(Math.random() * hidden.length)];
  const next = [...pattern];
  next[idx] = word[idx];
  return next;
}

/** Converts pattern array to display string. Spaces in word become visible gaps. */
export function patternToString(pattern: string[]): string {
  return pattern.join(' ');
}

export function buildRoundPatterns(
  word: string,
  startedAt: number,
  totalTimeSec: number
): { basePattern: string; hint1: HintReveal; hint2: HintReveal } {
  const totalMs = totalTimeSec * 1000;
  const base = wordToPatternArray(word);
  const p1 = revealOneLetter(word, base);
  const p2 = revealOneLetter(word, p1);

  return {
    basePattern: patternToString(base),
    hint1: { revealAt: startedAt + totalMs * 0.5, pattern: patternToString(p1) },
    hint2: { revealAt: startedAt + (totalMs * 2) / 3, pattern: patternToString(p2) },
  };
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

/** Points for a guesser: 200 (min) to 1000 (max, instant guess) */
export function calcGuesserPoints(elapsedMs: number, totalTimeSec: number): number {
  const ratio = Math.max(0, Math.min(1, elapsedMs / (totalTimeSec * 1000)));
  return Math.round(800 * (1 - ratio)) + 200;
}

/** Points for the drawer: 100 per correct guesser */
export const DRAWER_POINTS_PER_GUESSER = 100;

// ─── Guess normalization ──────────────────────────────────────────────────────

export function normalizeGuess(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// ─── Room sanitizer (removes word before sending to clients) ──────────────────

export type RoundPublic = Omit<CurrentRound, 'word'>;

export function sanitizeRoom(room: Room): Omit<Room, 'currentRound'> & { currentRound: RoundPublic | null } {
  if (!room.currentRound) return { ...room, currentRound: null };
  // biome-ignore lint/correctness/noUnusedVariables: intentional omission
  const { word: _word, ...roundPublic } = room.currentRound;
  return { ...room, currentRound: roundPublic };
}

// ─── Drawer queue helpers ─────────────────────────────────────────────────────

export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
