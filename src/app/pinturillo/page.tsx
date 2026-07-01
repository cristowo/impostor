'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Palette, ArrowRight } from 'lucide-react';
import { BackButton } from '@/app/BackButton';

export default function PinturilloLanding() {
  const router = useRouter();
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [gameMode, setGameMode] = useState<'lol' | 'clash' | 'minecraft'>('lol');
  const [rounds, setRounds] = useState(3);
  const [timePerRound, setTimePerRound] = useState(60);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate() {
    if (!playerName.trim()) { setError('Ingresa tu nombre'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/pinturillo/rooms/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: playerName.trim(), gameMode, rounds, timePerRound }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      localStorage.setItem('pinturillo_session', JSON.stringify({
        roomId: data.roomId, playerId: data.playerId, playerName: playerName.trim(),
      }));
      router.push(`/pinturillo/${data.roomId}`);
    } catch { setError('Error de conexión'); }
    finally { setLoading(false); }
  }

  async function handleJoin() {
    if (!playerName.trim()) { setError('Ingresa tu nombre'); return; }
    if (!roomCode.trim()) { setError('Ingresa el código de sala'); return; }
    setLoading(true); setError('');
    try {
      const code = roomCode.toUpperCase().trim();
      const res = await fetch('/api/pinturillo/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId: code, playerName: playerName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      localStorage.setItem('pinturillo_session', JSON.stringify({
        roomId: code, playerId: data.playerId, playerName: playerName.trim(),
      }));
      router.push(`/pinturillo/${code}`);
    } catch { setError('Error de conexión'); }
    finally { setLoading(false); }
  }

  return (
    <div className="relative min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4">
      <BackButton />
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Palette className="text-purple-400" size={36} />
            <h1 className="text-4xl font-bold text-purple-400">Pinturillo</h1>
          </div>
          <p className="text-gray-400 text-sm">Dibujo en pizarra · Adivina en tu celular</p>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-900 rounded-xl p-1 mb-6">
          {(['create', 'join'] as const).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(''); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                tab === t ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {t === 'create' ? 'Crear sala' : 'Unirse a sala'}
            </button>
          ))}
        </div>

        <div className="bg-gray-900 rounded-2xl p-6 space-y-4">
          {/* Player name (shared) */}
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Tu nombre</label>
            <input
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
              placeholder="Ej: Nigin"
              value={playerName}
              onChange={e => setPlayerName(e.target.value)}
              maxLength={20}
              onKeyDown={e => e.key === 'Enter' && (tab === 'create' ? handleCreate() : handleJoin())}
            />
          </div>

          {tab === 'create' ? (
            <>
              {/* Game mode */}
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Modo de juego</label>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { value: 'lol', label: 'LoL', emoji: '⚔️' },
                    { value: 'clash', label: 'Clash', emoji: '🏰' },
                    { value: 'minecraft', label: 'Minecraft', emoji: '⛏️' },
                  ] as const).map(m => (
                    <button
                      key={m.value}
                      onClick={() => setGameMode(m.value)}
                      className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                        gameMode === m.value
                          ? 'bg-purple-600 border-purple-500 text-white'
                          : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      {m.emoji} {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rounds */}
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Rondas por jugador: <span className="text-white font-medium">{rounds}</span></label>
                <input
                  type="range" min={1} max={5} value={rounds}
                  onChange={e => setRounds(Number(e.target.value))}
                  className="w-full accent-purple-500"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-0.5">
                  <span>1</span><span>5</span>
                </div>
              </div>

              {/* Time per round */}
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Tiempo por ronda</label>
                <div className="grid grid-cols-4 gap-2">
                  {[30, 60, 90, 120].map(t => (
                    <button
                      key={t}
                      onClick={() => setTimePerRound(t)}
                      className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                        timePerRound === t
                          ? 'bg-purple-600 border-purple-500 text-white'
                          : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      {t}s
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleCreate}
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors mt-2"
              >
                {loading ? 'Creando...' : <><span>Crear sala</span><ArrowRight size={18} /></>}
              </button>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Código de sala</label>
                <input
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors uppercase tracking-widest text-lg font-mono text-center"
                  placeholder="ABC123"
                  value={roomCode}
                  onChange={e => setRoomCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  onKeyDown={e => e.key === 'Enter' && handleJoin()}
                />
              </div>

              <button
                onClick={handleJoin}
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                {loading ? 'Uniéndose...' : <><span>Unirse</span><ArrowRight size={18} /></>}
              </button>
            </>
          )}

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}
        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          Uno dibuja en la pizarra · Los demás adivinan desde su celular
        </p>
      </div>
    </div>
  );
}
