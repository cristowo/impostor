'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Bomb, Volume2, VolumeX, Play, RotateCcw, Pencil } from 'lucide-react';

type Phase = 'setup' | 'running' | 'exploded';

const MIN_MS = 15000;
const MAX_MS = 45000;

export default function BombaGame() {
  const [phase, setPhase] = useState<Phase>('setup');
  const [theme, setTheme] = useState('');
  const [muted, setMuted] = useState(false);
  const [tick, setTick] = useState(0);

  const audioRef = useRef<AudioContext | null>(null);
  const tickRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const boomRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startAt = useRef(0);
  const durationRef = useRef(0);
  const mutedRef = useRef(muted);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(
    () => () => {
      if (tickRef.current) clearTimeout(tickRef.current);
      if (boomRef.current) clearTimeout(boomRef.current);
    },
    []
  );

  function ensureAudio() {
    if (!audioRef.current) {
      const Ctx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioRef.current = new Ctx();
    }
    void audioRef.current?.resume();
  }

  function beep(freq: number, ms: number) {
    const ac = audioRef.current;
    if (!ac || mutedRef.current) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    const t = ac.currentTime;
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + ms / 1000);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + ms / 1000);
  }

  function boom() {
    const ac = audioRef.current;
    if (!ac || mutedRef.current) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sawtooth';
    const t = ac.currentTime;
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.5);
    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.6);
  }

  // Tic-tac que acelera según el tiempo transcurrido (la duración es oculta).
  function scheduleTick() {
    const p = Math.min(1, (Date.now() - startAt.current) / durationRef.current);
    beep(320 + p * 340, 55);
    setTick((n) => n + 1);
    const interval = 600 - p * 480; // 600ms -> 120ms
    tickRef.current = setTimeout(scheduleTick, interval);
  }

  function explode() {
    if (tickRef.current) clearTimeout(tickRef.current);
    boom();
    navigator.vibrate?.(500);
    setPhase('exploded');
  }

  function start() {
    ensureAudio();
    durationRef.current = MIN_MS + Math.random() * (MAX_MS - MIN_MS);
    startAt.current = Date.now();
    setTick(0);
    setPhase('running');
    scheduleTick();
    boomRef.current = setTimeout(explode, durationRef.current);
  }

  function backToSetup() {
    if (tickRef.current) clearTimeout(tickRef.current);
    if (boomRef.current) clearTimeout(boomRef.current);
    setPhase('setup');
  }

  const themeText = theme.trim();

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-800 shrink-0">
        <Link href="/" className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft size={22} />
        </Link>
        <Bomb className="text-red-400" size={22} />
        <h1 className="text-lg font-bold text-red-400">Bomba</h1>
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          title={muted ? 'Activar sonido' : 'Silenciar'}
          className="ml-auto text-gray-400 hover:text-white transition-colors"
        >
          {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>

      <div className="flex-1 relative flex flex-col items-center justify-center gap-6 p-6 text-center overflow-hidden">
        {phase === 'setup' && (
          <div className="w-full max-w-sm space-y-6">
            <p className="text-gray-400 leading-relaxed">
              El que inicia dice el <span className="text-red-400 font-semibold">tema</span>. Por turnos,
              cada uno dice una palabra del tema y pasa el teléfono. Quien lo tenga cuando explote,{' '}
              <span className="text-red-400 font-semibold">pierde</span>.
            </p>
            <input
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="Tema (ej: frutas, países…)"
              maxLength={40}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-center text-lg text-white placeholder-gray-600 focus:outline-none focus:border-red-500 transition-colors"
            />
            <button
              type="button"
              onClick={start}
              className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 text-lg transition-colors"
            >
              <Play size={22} /> Encender mecha
            </button>
          </div>
        )}

        {phase === 'running' && (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.18),transparent_70%)] animate-pulse pointer-events-none" />
            <p className="relative text-sm uppercase tracking-widest text-gray-500">Tema</p>
            <p className="relative text-3xl font-black text-red-400 min-h-9">
              {themeText || '¡Palabras del tema!'}
            </p>
            <div key={tick} className="relative anim-thump text-8xl select-none">
              💣
            </div>
            <p className="relative text-gray-400 max-w-xs">
              Di una palabra y pasa el teléfono, rápido…
            </p>
          </>
        )}

        {phase === 'exploded' && (
          <div className="space-y-6">
            <div className="anim-boom text-8xl select-none">💥</div>
            <div>
              <p className="text-4xl font-black text-red-500">¡Explotó!</p>
              <p className="text-gray-400 mt-2">Pierde quien tenga el teléfono.</p>
            </div>
            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={start}
                className="bg-red-600 hover:bg-red-500 text-white font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw size={20} /> Otra ronda
              </button>
              <button
                type="button"
                onClick={backToSetup}
                className="bg-gray-800 hover:bg-gray-700 text-gray-200 font-medium px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                <Pencil size={18} /> Cambiar tema
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
