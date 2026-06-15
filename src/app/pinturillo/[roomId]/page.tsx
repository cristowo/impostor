'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Pusher from 'pusher-js';
import { Trophy, Crown, Copy, Check, ArrowRight, Users } from 'lucide-react';
import DrawerView from './DrawerView';
import GuesserView from './GuesserView';

type PlayerPublic = { id: string; name: string; score: number; isAdmin: boolean };
type HintReveal = { revealAt: number; pattern: string };
type RoundPublic = {
  number: number; drawerId: string; startedAt: number; totalTime: number;
  guessedBy: string[]; basePattern: string; hint1: HintReveal; hint2: HintReveal;
};
type RoomPublic = {
  roomId: string; adminId: string; gameMode: string;
  status: 'waiting' | 'playing' | 'finished';
  config: { rounds: number; timePerRound: number };
  players: PlayerPublic[]; currentRound: RoundPublic | null; completedRounds: number;
};
type ChatMsg = {
  id: string; type: 'correct' | 'incorrect' | 'system';
  playerName: string; text: string; points?: number;
};
type Session = { roomId: string; playerId: string; playerName: string };
type RoundEndInfo = {
  word: string; nextDrawerId: string; nextDrawerName: string;
  completedRounds: number; totalRounds: number;
};
type FinalScore = { id: string; name: string; score: number };

export default function RoomPage() {
  const router = useRouter();
  const params = useParams();
  const roomId = (params?.roomId as string) ?? '';

  const [room, setRoom] = useState<RoomPublic | null>(null);
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [activeRound, setActiveRound] = useState<RoundPublic | null>(null);
  const [currentPattern, setCurrentPattern] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [hasGuessedCorrectly, setHasGuessedCorrectly] = useState(false);
  const [chat, setChat] = useState<ChatMsg[]>([]);
  const [roundEndInfo, setRoundEndInfo] = useState<RoundEndInfo | null>(null);
  const [nextDrawerId, setNextDrawerId] = useState('');
  const [finalScores, setFinalScores] = useState<FinalScore[]>([]);
  const [winner, setWinner] = useState<FinalScore | null>(null);
  const [pageError, setPageError] = useState('');
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  // Inline join form state
  const [joinName, setJoinName] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinError, setJoinError] = useState('');

  // Copy code
  const [copied, setCopied] = useState(false);

  const drawerWordRef = useRef('');
  const hasSkippedRef = useRef(false);
  const activeRoundRef = useRef<RoundPublic | null>(null);
  activeRoundRef.current = activeRound;

  // Session initialization
  useEffect(() => {
    try {
      const raw = localStorage.getItem('pinturillo_session');
      if (raw) {
        const s: Session = JSON.parse(raw);
        if (s.roomId === roomId) {
          setSession(s);
          fetchRoom(s);
          return;
        }
      }
    } catch {}
    setSession(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  const fetchRoom = useCallback(async (s: Session) => {
    try {
      const res = await fetch(`/api/pinturillo/rooms/${roomId}?playerId=${s.playerId}`);
      const data = await res.json();
      if (!res.ok) { setPageError(data.error ?? 'Sala no encontrada'); return; }

      setRoom(data.room);

      if (data.word) {
        drawerWordRef.current = data.word;
      }

      if (data.room.currentRound) {
        const round: RoundPublic = data.room.currentRound;
        setActiveRound(round);
        const now = Date.now();
        const elapsed = now - round.startedAt;
        const remaining = Math.max(0, round.totalTime - elapsed / 1000);
        setTimeLeft(Math.ceil(remaining));

        if (now >= round.hint2.revealAt) setCurrentPattern(round.hint2.pattern);
        else if (now >= round.hint1.revealAt) setCurrentPattern(round.hint1.pattern);
        else setCurrentPattern(round.basePattern);
      }
    } catch {
      setPageError('Error de conexión');
    }
  }, [roomId]);

  // Pusher subscription
  useEffect(() => {
    if (!session) return;

    const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    });

    const channel = pusher.subscribe(`room-${roomId}`);

    channel.bind('player-joined', (data: { player: PlayerPublic }) => {
      setRoom(prev => {
        if (!prev) return prev;
        const exists = prev.players.find(p => p.id === data.player.id);
        if (exists) return prev;
        return { ...prev, players: [...prev.players, data.player] };
      });
    });

    channel.bind('player-left', (data: { playerId: string }) => {
      if (data.playerId === session.playerId) {
        // We were kicked
        localStorage.removeItem('pinturillo_session');
        router.push('/pinturillo');
        return;
      }
      setRoom(prev => prev ? { ...prev, players: prev.players.filter(p => p.id !== data.playerId) } : prev);
    });

    channel.bind('game-started', (data: { firstDrawerId: string }) => {
      setRoom(prev => prev ? { ...prev, status: 'playing' } : prev);
      setNextDrawerId(data.firstDrawerId);
    });

    channel.bind('round-started', (data: {
      roundNumber: number; drawerId: string; drawerName: string;
      wordPattern: string; totalTime: number; startedAt: number;
      hint1: HintReveal; hint2: HintReveal;
    }) => {
      const round: RoundPublic = {
        number: data.roundNumber,
        drawerId: data.drawerId,
        startedAt: data.startedAt,
        totalTime: data.totalTime,
        guessedBy: [],
        basePattern: data.wordPattern,
        hint1: data.hint1,
        hint2: data.hint2,
      };
      setActiveRound(round);
      setHasGuessedCorrectly(false);
      hasSkippedRef.current = false;
      setRoundEndInfo(null);
      setCurrentPattern(data.wordPattern);
      const now = Date.now();
      const remaining = Math.max(0, data.totalTime - (now - data.startedAt) / 1000);
      setTimeLeft(Math.ceil(remaining));
      if (data.drawerId !== session.playerId) {
        drawerWordRef.current = '';
      }
    });

    channel.bind('guess-correct', (data: {
      playerName: string; playerId: string; points: number;
      players: PlayerPublic[]; guessedBy: string[];
    }) => {
      setRoom(prev => prev ? { ...prev, players: data.players } : prev);
      setActiveRound(prev => prev ? { ...prev, guessedBy: data.guessedBy } : prev);
      const msgId = `correct-${Date.now()}-${Math.random()}`;
      setChat(prev => [...prev, {
        id: msgId, type: 'correct', playerName: data.playerName,
        text: `¡${data.playerName} adivinó!`, points: data.points,
      }]);
      if (data.playerId === session.playerId) {
        setHasGuessedCorrectly(true);
      }
    });

    channel.bind('guess-incorrect', (data: { playerName: string; guess: string }) => {
      const msgId = `incorrect-${Date.now()}-${Math.random()}`;
      setChat(prev => [...prev, {
        id: msgId, type: 'incorrect', playerName: data.playerName,
        text: data.guess,
      }]);
    });

    channel.bind('round-ended', (data: {
      word: string; nextDrawerId: string; nextDrawerName: string;
      completedRounds: number; totalRounds: number; players: PlayerPublic[];
    }) => {
      setActiveRound(null);
      drawerWordRef.current = '';
      setRoom(prev => prev ? { ...prev, players: data.players, completedRounds: data.completedRounds } : prev);
      setRoundEndInfo({
        word: data.word, nextDrawerId: data.nextDrawerId,
        nextDrawerName: data.nextDrawerName,
        completedRounds: data.completedRounds, totalRounds: data.totalRounds,
      });
      setNextDrawerId(data.nextDrawerId);
      const msgId = `system-${Date.now()}-${Math.random()}`;
      setChat(prev => [...prev, {
        id: msgId, type: 'system', playerName: '',
        text: `La palabra era: "${data.word}"`,
      }]);
    });

    channel.bind('game-ended', (data: {
      players: PlayerPublic[]; winner: FinalScore;
    }) => {
      setRoom(prev => prev ? { ...prev, status: 'finished', players: data.players } : prev);
      const scores: FinalScore[] = data.players
        .map(p => ({ id: p.id, name: p.name, score: p.score }))
        .sort((a, b) => b.score - a.score);
      setFinalScores(scores);
      setWinner(data.winner ?? scores[0] ?? null);
      setActiveRound(null);
      const msgId = `system-end-${Date.now()}`;
      setChat(prev => [...prev, {
        id: msgId, type: 'system', playerName: '', text: '¡Juego terminado!',
      }]);
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(`room-${roomId}`);
      pusher.disconnect();
    };
  }, [session, roomId]);

  // Timer
  useEffect(() => {
    if (!activeRound) return;
    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = now - activeRound.startedAt;
      const remaining = Math.max(0, activeRound.totalTime - elapsed / 1000);
      setTimeLeft(Math.ceil(remaining));

      if (now >= activeRound.hint2.revealAt) setCurrentPattern(activeRound.hint2.pattern);
      else if (now >= activeRound.hint1.revealAt) setCurrentPattern(activeRound.hint1.pattern);
      else setCurrentPattern(activeRound.basePattern);
    }, 500);
    return () => clearInterval(interval);
  }, [activeRound]);

  // Auto-skip on time up
  useEffect(() => {
    if (timeLeft === 0 && activeRound && !hasSkippedRef.current && session && room) {
      if (session.playerId === activeRound.drawerId || room.adminId === session.playerId) {
        hasSkippedRef.current = true;
        fetch(`/api/pinturillo/rooms/${roomId}/skip`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId: session.playerId }),
        }).catch(() => {});
      }
    }
  }, [timeLeft, activeRound, session, room, roomId]);

  const handleGuess = useCallback(async (guess: string): Promise<void> => {
    if (!session) return;
    try {
      const res = await fetch(`/api/pinturillo/rooms/${roomId}/guess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, guess }),
      });
      const data = await res.json();
      if (data.correct) setHasGuessedCorrectly(true);
    } catch {}
  }, [session, roomId]);

  const handleStartRound = useCallback(async () => {
    if (!session || pendingAction) return;
    setPendingAction('start-round');
    try {
      const res = await fetch(`/api/pinturillo/rooms/${roomId}/round`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId }),
      });
      const data = await res.json();
      if (data.word) drawerWordRef.current = data.word;
    } catch {}
    finally { setPendingAction(null); }
  }, [session, roomId, pendingAction]);

  const handleStartGame = useCallback(async () => {
    if (!session || pendingAction) return;
    setPendingAction('start-game');
    try {
      await fetch(`/api/pinturillo/rooms/${roomId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId }),
      });
    } catch {}
    finally { setPendingAction(null); }
  }, [session, roomId, pendingAction]);

  const handleSkip = useCallback(async () => {
    if (!session || pendingAction) return;
    hasSkippedRef.current = true;
    setPendingAction('skip');
    try {
      await fetch(`/api/pinturillo/rooms/${roomId}/skip`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId }),
      });
    } catch {}
    finally { setPendingAction(null); }
  }, [session, roomId, pendingAction]);

  const handleEndGame = useCallback(async () => {
    if (!session || pendingAction) return;
    setPendingAction('end-game');
    try {
      await fetch(`/api/pinturillo/rooms/${roomId}/end`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId }),
      });
    } catch {}
    finally { setPendingAction(null); }
  }, [session, roomId, pendingAction]);

  const handleKick = useCallback(async (targetId: string) => {
    if (!session || pendingAction) return;
    setPendingAction(`kick-${targetId}`);
    try {
      await fetch(`/api/pinturillo/rooms/${roomId}/kick`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: session.playerId, targetId }),
      });
    } catch {}
    finally { setPendingAction(null); }
  }, [session, roomId, pendingAction]);

  // Inline join handler
  async function handleInlineJoin() {
    if (!joinName.trim()) { setJoinError('Ingresa tu nombre'); return; }
    setJoinLoading(true); setJoinError('');
    try {
      const res = await fetch('/api/pinturillo/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, playerName: joinName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { setJoinError(data.error ?? 'Error al unirse'); return; }
      const s: Session = { roomId, playerId: data.playerId, playerName: joinName.trim() };
      localStorage.setItem('pinturillo_session', JSON.stringify(s));
      setSession(s);
      fetchRoom(s);
    } catch { setJoinError('Error de conexión'); }
    finally { setJoinLoading(false); }
  }

  function handleCopyCode() {
    if (!room) return;
    const code = room.roomId;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => legacyCopy(code));
    } else {
      legacyCopy(code);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function legacyCopy(text: string) {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(el);
    el.focus();
    el.select();
    try { document.execCommand('copy'); } catch {}
    document.body.removeChild(el);
  }

  // ── Error screen ──
  if (pageError) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <p className="text-red-400 text-lg font-semibold">{pageError}</p>
          <button
            onClick={() => router.push('/pinturillo')}
            className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl font-medium transition-colors"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  // ── No session: show join form ──
  if (session === null) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-gray-900 rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-bold text-purple-400 text-center">Unirse a la sala</h2>
          <p className="text-gray-400 text-sm text-center">Código: <span className="font-mono text-white font-bold">{roomId}</span></p>
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Tu nombre</label>
            <input
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
              placeholder="Ej: Nigin"
              value={joinName}
              onChange={e => setJoinName(e.target.value)}
              maxLength={20}
              onKeyDown={e => e.key === 'Enter' && handleInlineJoin()}
            />
          </div>
          {joinError && <p className="text-red-400 text-sm text-center">{joinError}</p>}
          <button
            onClick={handleInlineJoin}
            disabled={joinLoading}
            className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            {joinLoading ? 'Uniéndose...' : <><span>Unirse</span><ArrowRight size={18} /></>}
          </button>
        </div>
      </div>
    );
  }

  // ── Loading ──
  if (session === undefined || !room) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-400 text-sm">Cargando sala...</p>
        </div>
      </div>
    );
  }

  const isAdmin = room.adminId === session.playerId;

  // ── Lobby ──
  if (room.status === 'waiting') {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-4">
          <div className="text-center">
            <p className="text-gray-400 text-sm mb-1">Código de sala</p>
            <div className="flex items-center justify-center gap-2">
              <span className="text-3xl font-mono font-bold text-white tracking-widest">{room.roomId}</span>
              <button
                onClick={handleCopyCode}
                className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors text-gray-400 hover:text-white"
              >
                {copied ? <Check size={18} className="text-green-400" /> : <Copy size={18} />}
              </button>
            </div>
            <p className="text-gray-600 text-xs mt-1">Comparte este código</p>
          </div>

          <div className="bg-gray-900 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 mb-3">
              <Users size={16} className="text-gray-400" />
              <span className="text-sm text-gray-400">{room.players.length} jugador{room.players.length !== 1 ? 'es' : ''}</span>
            </div>
            {room.players.map(p => (
              <div key={p.id} className="flex items-center gap-2 py-1.5">
                {p.isAdmin && <Crown size={14} className="text-yellow-400 flex-shrink-0" />}
                {!p.isAdmin && <div className="w-3.5" />}
                <span className={`flex-1 text-sm ${p.id === session.playerId ? 'text-white font-semibold' : 'text-gray-300'}`}>
                  {p.name}
                  {p.id === session.playerId && <span className="text-gray-500 text-xs ml-1">(tú)</span>}
                </span>
                {isAdmin && p.id !== session.playerId && (
                  <button
                    onClick={() => handleKick(p.id)}
                    disabled={pendingAction === `kick-${p.id}`}
                    className="text-gray-600 hover:text-red-400 disabled:opacity-40 transition-colors text-xs px-1.5 py-0.5 rounded"
                    title="Expulsar jugador"
                  >
                    {pendingAction === `kick-${p.id}`
                      ? <div className="w-3 h-3 border border-gray-500 border-t-transparent rounded-full animate-spin" />
                      : '✕'}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="bg-gray-900 rounded-xl p-3 text-xs text-gray-500 space-y-1">
            <p>Modo: <span className="text-gray-300 capitalize">{room.gameMode}</span></p>
            <p>Rondas: <span className="text-gray-300">{room.config.rounds} por jugador</span></p>
            <p>Tiempo: <span className="text-gray-300">{room.config.timePerRound}s por ronda</span></p>
          </div>

          {isAdmin ? (
            <button
              onClick={handleStartGame}
              disabled={room.players.length < 2 || pendingAction === 'start-game'}
              className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              {pendingAction === 'start-game'
                ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Iniciando...</span></>
                : <><span>Iniciar Juego</span><ArrowRight size={18} /></>}
            </button>
          ) : (
            <p className="text-center text-gray-500 text-sm py-2">Esperando al admin...</p>
          )}

          {room.players.length < 2 && isAdmin && (
            <p className="text-center text-yellow-500 text-xs">Necesitas al menos 2 jugadores</p>
          )}
        </div>
      </div>
    );
  }

  // ── Finished ──
  if (room.status === 'finished') {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-5">
          <div className="text-center">
            <Trophy className="text-yellow-400 mx-auto mb-2" size={48} />
            <h2 className="text-2xl font-bold">¡Juego terminado!</h2>
          </div>

          {winner && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4 text-center">
              <p className="text-yellow-400 text-xs font-medium mb-1">GANADOR</p>
              <p className="text-xl font-bold text-white">{winner.name}</p>
              <p className="text-yellow-400 text-sm">{winner.score} puntos</p>
            </div>
          )}

          <div className="bg-gray-900 rounded-2xl p-4 space-y-2">
            <p className="text-xs text-gray-400 font-medium mb-3 uppercase tracking-wide">Clasificación final</p>
            {finalScores.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 py-1.5">
                <span className={`text-sm font-bold w-5 text-center ${
                  i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-amber-600' : 'text-gray-500'
                }`}>{i + 1}</span>
                <span className={`flex-1 text-sm ${p.id === session.playerId ? 'text-white font-semibold' : 'text-gray-300'}`}>
                  {p.name}
                </span>
                <span className="text-purple-400 text-sm font-medium">{p.score} pts</span>
              </div>
            ))}
          </div>

          <button
            onClick={() => router.push('/pinturillo')}
            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-semibold py-3.5 rounded-xl transition-colors"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  // ── Playing ──

  // Between rounds
  if (!activeRound) {
    const isNextDrawer = session.playerId === nextDrawerId;
    const nextDrawerName = roundEndInfo?.nextDrawerName
      ?? room.players.find(p => p.id === nextDrawerId)?.name
      ?? 'Alguien';
    const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score);
    const cycleNum = roundEndInfo
      ? Math.ceil(roundEndInfo.completedRounds / room.players.length)
      : 1;
    const totalCycles = room.config.rounds;

    return (
      <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-4">
          {roundEndInfo && (
            <div className="text-center bg-gray-900 rounded-2xl p-5">
              <p className="text-gray-400 text-sm mb-1">La palabra era</p>
              <p className="text-3xl font-bold text-purple-400">{roundEndInfo.word}</p>
              <p className="text-gray-500 text-xs mt-2">
                Ciclo {cycleNum} de {totalCycles}
              </p>
            </div>
          )}

          <div className="bg-gray-900 rounded-2xl p-4 space-y-2">
            <p className="text-xs text-gray-400 font-medium mb-2 uppercase tracking-wide">Puntuaciones</p>
            {sortedPlayers.map((p, i) => (
              <div key={p.id} className="flex items-center gap-2 py-1">
                <span className="text-xs text-gray-500 w-4 text-center">{i + 1}</span>
                <span className={`flex-1 text-sm ${p.id === session.playerId ? 'text-white font-semibold' : 'text-gray-300'}`}>
                  {p.name}
                </span>
                <span className="text-purple-400 text-sm font-medium">{p.score} pts</span>
              </div>
            ))}
          </div>

          {isNextDrawer ? (
            <div className="text-center space-y-3">
              <p className="text-green-400 font-semibold">¡Es tu turno de dibujar! Prepárate...</p>
              <button
                onClick={handleStartRound}
                disabled={pendingAction === 'start-round'}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                {pendingAction === 'start-round'
                  ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Cargando...</span></>
                  : <><span>Empezar ronda</span><ArrowRight size={18} /></>}
              </button>
            </div>
          ) : (
            <p className="text-center text-gray-400 text-sm py-2">
              Esperando que <span className="text-white font-semibold">{nextDrawerName}</span> empiece a dibujar...
            </p>
          )}

          {isAdmin && (
            <button
              onClick={handleEndGame}
              disabled={pendingAction === 'end-game'}
              className="w-full text-gray-500 text-xs py-2 hover:text-gray-400 disabled:opacity-40 transition-colors flex items-center justify-center gap-1.5"
            >
              {pendingAction === 'end-game'
                ? <><div className="w-3 h-3 border border-gray-500 border-t-transparent rounded-full animate-spin" /><span>Terminando...</span></>
                : 'Terminar juego'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Active round — Drawer
  if (activeRound && session.playerId === activeRound.drawerId) {
    return (
      <DrawerView
        word={drawerWordRef.current}
        timeLeft={timeLeft}
        totalTime={activeRound.totalTime}
        currentPattern={currentPattern}
        players={room.players}
        chat={chat}
        roundNumber={activeRound.number}
        totalRounds={room.config.rounds * room.players.length}
        onSkip={handleSkip}
        skipPending={pendingAction === 'skip'}
        onEndGame={isAdmin ? handleEndGame : undefined}
        endGamePending={pendingAction === 'end-game'}
        playerId={session.playerId}
      />
    );
  }

  // Active round — Guesser
  const drawer = room.players.find(p => p.id === activeRound.drawerId);

  return (
    <GuesserView
      currentPattern={currentPattern}
      timeLeft={timeLeft}
      totalTime={activeRound.totalTime}
      players={room.players}
      chat={chat}
      drawerName={drawer?.name ?? 'Alguien'}
      hasGuessedCorrectly={hasGuessedCorrectly}
      onGuess={handleGuess}
      roundNumber={activeRound.number}
      totalRounds={room.config.rounds * room.players.length}
    />
  );
}
