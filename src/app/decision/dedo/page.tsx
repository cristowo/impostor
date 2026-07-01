'use client';

import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, Hand, RotateCcw } from 'lucide-react';

interface Point {
  id: string;
  x: number;
  y: number;
  color: string;
}

interface Drop {
  left: number;
  size: number;
  rise: number;
  sway: number;
  delay: number;
  o: number;
}

type Phase = 'waiting' | 'counting' | 'result';

const PALETTE = [
  '#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7',
  '#ec4899', '#06b6d4', '#f97316', '#84cc16', '#14b8a6',
  '#6366f1', '#f43f5e',
];
const SELECT_DELAY = 3000;

export default function FingerPicker() {
  const [points, setPoints] = useState<Point[]>([]);
  const [phase, setPhase] = useState<Phase>('waiting');
  const [winner, setWinner] = useState<Point | null>(null);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [drops, setDrops] = useState<Drop[]>([]);

  const phaseRef = useRef<Phase>(phase);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const keySlotsRef = useRef<Map<string, number>>(new Map());
  const usedSlotsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    if (phase !== 'counting') return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // Gotas con parámetros aleatorios: solo en el cliente para no romper la hidratación.
  useEffect(() => {
    setDrops(
      Array.from({ length: 14 }, () => ({
        left: Math.random() * 100,
        size: 44 + Math.random() * 56,
        rise: 7 + Math.random() * 6,
        sway: 3 + Math.random() * 3,
        delay: Math.random() * 9,
        o: 0.25 + Math.random() * 0.3,
      }))
    );
  }, []);

  const selectWinner = useCallback(() => {
    setPoints((current) => {
      if (current.length === 0) {
        setPhase('waiting');
        return current;
      }
      const chosen = current[Math.floor(Math.random() * current.length)];
      setWinner(chosen);
      setPhase('result');
      return current;
    });
  }, []);

  const addPoint = useCallback(
    (id: string, x: number, y: number) => {
      if (phaseRef.current === 'result') return;
      setPoints((current) => {
        if (current.some((p) => p.id === id)) return current;
        const usedColors = new Set(current.map((p) => p.color));
        const color = PALETTE.find((c) => !usedColors.has(c)) ?? PALETTE[current.length % PALETTE.length];
        return [...current, { id, x, y, color }];
      });
      setPhase('counting');
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setDeadline(Date.now() + SELECT_DELAY);
      timeoutRef.current = setTimeout(selectWinner, SELECT_DELAY);
    },
    [selectWinner]
  );

  const updatePoint = useCallback((id: string, x: number, y: number) => {
    setPoints((current) => current.map((p) => (p.id === id ? { ...p, x, y } : p)));
  }, []);

  const removePoint = useCallback((id: string) => {
    setPoints((current) => {
      const next = current.filter((p) => p.id !== id);
      if (next.length === 0) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setDeadline(null);
        setPhase('waiting');
      }
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    keySlotsRef.current.clear();
    usedSlotsRef.current.clear();
    setPoints([]);
    setWinner(null);
    setDeadline(null);
    setPhase('waiting');
  }, []);

  // Keyboard fallback for desktops without a touchscreen: hold a key to register a player.
  // Each key keeps a stable slot for as long as it's held, so releasing one key never
  // shifts or hides the position of another key that's still pressed.
  useEffect(() => {
    function keyboardSlot(index: number) {
      const cols = 5;
      const col = index % cols;
      const row = Math.floor(index / cols);
      return {
        x: (window.innerWidth * (col + 1)) / (cols + 1),
        y: window.innerHeight * 0.55 + row * 70,
      };
    }
    function allocateSlot(): number {
      let i = 0;
      while (usedSlotsRef.current.has(i)) i++;
      usedSlotsRef.current.add(i);
      return i;
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.repeat) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (keySlotsRef.current.has(e.code)) return;
      const slot = allocateSlot();
      keySlotsRef.current.set(e.code, slot);
      const { x, y } = keyboardSlot(slot);
      addPoint(`key-${e.code}`, x, y);
    }
    function onKeyUp(e: KeyboardEvent) {
      const slot = keySlotsRef.current.get(e.code);
      if (slot !== undefined) {
        usedSlotsRef.current.delete(slot);
        keySlotsRef.current.delete(e.code);
      }
      removePoint(`key-${e.code}`);
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [addPoint, removePoint]);

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    for (const t of Array.from(e.changedTouches)) {
      addPoint(`touch-${t.identifier}`, t.clientX, t.clientY);
    }
  }
  function handleTouchMove(e: TouchEvent<HTMLDivElement>) {
    for (const t of Array.from(e.changedTouches)) {
      updatePoint(`touch-${t.identifier}`, t.clientX, t.clientY);
    }
  }
  function handleTouchEnd(e: TouchEvent<HTMLDivElement>) {
    for (const t of Array.from(e.changedTouches)) {
      removePoint(`touch-${t.identifier}`);
    }
  }

  const remainingMs = deadline ? Math.max(0, deadline - now) : 0;
  const winnerStillThere = winner ? points.some((p) => p.id === winner.id) : false;

  // El color de las gotas se adapta a los dedos durante la cuenta.
  const dropColors = phase === 'counting' && points.length > 0 ? points.map((p) => p.color) : PALETTE;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col overflow-hidden">
      <div className="flex items-center gap-3 p-4 border-b border-gray-800 shrink-0">
        <Link href="/decision" className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft size={22} />
        </Link>
        <Hand className="text-pink-400" size={22} />
        <h1 className="text-lg font-bold text-pink-400">Dedo en la pantalla</h1>
        {phase === 'result' && (
          <button
            onClick={reset}
            className="ml-auto flex items-center gap-1.5 text-xs text-gray-300 hover:text-white border border-gray-700 hover:border-gray-600 rounded-lg px-2.5 py-1.5 transition-colors"
          >
            <RotateCcw size={14} /> Otra vez
          </button>
        )}
      </div>

      <div
        className="flex-1 relative select-none"
        style={{ touchAction: 'none' }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        {/* Fondo: gotas de color flotantes */}
        {phase !== 'result' && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {drops.map((d, i) => (
              <div
                key={i}
                className="absolute top-0 rounded-full will-change-transform"
                style={{
                  left: `${d.left}%`,
                  width: d.size,
                  height: d.size,
                  marginLeft: -d.size / 2,
                  ['--o' as string]: d.o,
                  animation: `drop-rise ${d.rise}s linear ${d.delay}s infinite`,
                }}
              >
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${dropColors[i % dropColors.length]} 0%, transparent 70%)`,
                    animation: `drop-sway ${d.sway}s ease-in-out ${d.delay}s infinite alternate`,
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {phase === 'waiting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-6 pointer-events-none">
            <Hand size={48} className="text-gray-600" />
            <p className="text-gray-400 max-w-xs">
              Cada jugador pone un dedo en la pantalla (o mantiene presionada una tecla del teclado). Cuando
              dejen de aparecer dedos nuevos por 3 segundos, se elige a uno al azar.
            </p>
          </div>
        )}

        {phase === 'counting' && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-gray-900/80 border border-gray-700 rounded-full px-4 py-1.5 text-sm font-semibold text-gray-200 pointer-events-none">
            Eligiendo en {(remainingMs / 1000).toFixed(1)}s · {points.length} dedo{points.length !== 1 ? 's' : ''}
          </div>
        )}

        {points.map((p) => {
          const isWinner = phase === 'result' && winner?.id === p.id;
          const size = isWinner ? 120 : 64;
          const dim = phase === 'result' && !isWinner;
          const pos = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
          return (
            <div key={p.id}>
              {/* Estela: halo suave que sigue al dedo con leve retardo */}
              <div
                className="absolute left-0 top-0 rounded-full pointer-events-none will-change-transform"
                style={{
                  width: size * 2.2,
                  height: size * 2.2,
                  transform: pos,
                  transition: 'transform 300ms ease-out, opacity 250ms',
                  background: `radial-gradient(circle, ${p.color}cc 0%, ${p.color}00 70%)`,
                  opacity: dim ? 0.15 : 0.6,
                }}
              />
              {/* Onda expansiva mientras se cuenta */}
              {phase === 'counting' && (
                <div
                  className="absolute left-0 top-0 pointer-events-none will-change-transform"
                  style={{ transform: pos, transition: 'transform 80ms linear' }}
                >
                  <div
                    className="rounded-full border-2"
                    style={{
                      width: size,
                      height: size,
                      marginLeft: -size / 2,
                      marginTop: -size / 2,
                      borderColor: p.color,
                      animation: 'finger-ripple 1.5s ease-out infinite',
                    }}
                  />
                </div>
              )}
              {/* Dedo */}
              <div
                className={`absolute left-0 top-0 rounded-full border-4 border-white shadow-xl will-change-transform ${isWinner ? 'animate-pulse' : ''}`}
                style={{
                  width: size,
                  height: size,
                  transform: pos,
                  transition: 'transform 80ms linear, width 300ms ease, height 300ms ease, opacity 250ms',
                  backgroundColor: p.color,
                  opacity: dim ? 0.25 : 1,
                }}
              />
            </div>
          );
        })}

        {phase === 'result' && winner && !winnerStillThere && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 pointer-events-none">
            <div className="w-28 h-28 rounded-full border-4 border-white shadow-xl animate-pulse" style={{ backgroundColor: winner.color }} />
            <p className="text-gray-300">¡Ganador elegido! (ya había soltado el dedo)</p>
          </div>
        )}

        {phase === 'result' && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center pointer-events-none">
            <p className="text-2xl font-black text-white">¡Tenemos un ganador!</p>
          </div>
        )}
      </div>
    </div>
  );
}
