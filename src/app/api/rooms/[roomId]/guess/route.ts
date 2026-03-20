import { NextRequest, NextResponse } from 'next/server';
import { pusherServer } from '@/lib/pusher';
import { getRoom, saveRoom } from '@/lib/redis';
import {
  normalizeGuess,
  calcGuesserPoints,
  DRAWER_POINTS_PER_GUESSER,
  shuffleArray,
} from '@/lib/game';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const { playerId, guess } = await request.json();

    if (!guess?.trim()) return NextResponse.json({ error: 'Intento vacío' }, { status: 400 });

    const room = await getRoom(roomId);
    if (!room) return NextResponse.json({ error: 'Sala no encontrada' }, { status: 404 });
    if (!room.currentRound) return NextResponse.json({ error: 'No hay ronda activa' }, { status: 400 });

    const round = room.currentRound;

    if (round.drawerId === playerId) {
      return NextResponse.json({ error: 'El dibujante no puede adivinar' }, { status: 400 });
    }
    if (round.guessedBy.includes(playerId)) {
      return NextResponse.json({ error: 'Ya adivinaste' }, { status: 400 });
    }

    const player = room.players.find(p => p.id === playerId);
    if (!player) return NextResponse.json({ error: 'Jugador no encontrado' }, { status: 404 });

    const isCorrect = normalizeGuess(guess) === normalizeGuess(round.word);

    if (!isCorrect) {
      await pusherServer.trigger(`room-${room.roomId}`, 'guess-incorrect', {
        playerName: player.name,
        guess: guess.trim(),
      });
      return NextResponse.json({ correct: false });
    }

    // Correcto: calcular puntos
    const elapsed = Date.now() - round.startedAt;
    const points = calcGuesserPoints(elapsed, round.totalTime);

    // Sumar puntos al adivinador
    player.score += points;

    // Sumar puntos al dibujante
    const drawer = room.players.find(p => p.id === round.drawerId);
    if (drawer) drawer.score += DRAWER_POINTS_PER_GUESSER;

    round.guessedBy.push(playerId);

    // ¿Todos adivinaron?
    const nonDrawers = room.players.filter(p => p.id !== round.drawerId);
    const allGuessed = nonDrawers.every(p => round.guessedBy.includes(p.id));

    await pusherServer.trigger(`room-${room.roomId}`, 'guess-correct', {
      playerName: player.name,
      playerId,
      pointsEarned: points,
      players: room.players,
      guessedBy: round.guessedBy,
    });

    if (allGuessed) {
      await endRound(room);
    } else {
      await saveRoom(room);
    }

    return NextResponse.json({ correct: true, points });
  } catch (err) {
    console.error('guess error:', err);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

/** Shared logic for ending a round (called from guess or skip) */
export async function endRound(room: Parameters<typeof saveRoom>[0]) {
  const round = room.currentRound!;
  const word = round.word;

  room.currentRound = null;

  // Si la cola de dibujantes está vacía → fin de ciclo
  if (room.drawerQueue.length === 0) {
    room.completedRounds += 1;

    if (room.completedRounds >= room.config.rounds) {
      // Juego terminado
      room.status = 'finished';
      await saveRoom(room);

      const sorted = [...room.players].sort((a, b) => b.score - a.score);
      await pusherServer.trigger(`room-${room.roomId}`, 'game-ended', {
        word,
        players: sorted,
        winner: sorted[0],
      });
      return;
    }

    // Nuevo ciclo: recargar cola con todos los jugadores
    room.drawerQueue = shuffleArray(room.players.map(p => p.id));
  }

  const nextDrawerId = room.drawerQueue[0];
  const nextDrawer = room.players.find(p => p.id === nextDrawerId);
  await saveRoom(room);

  await pusherServer.trigger(`room-${room.roomId}`, 'round-ended', {
    word,
    players: room.players,
    nextDrawerId,
    nextDrawerName: nextDrawer?.name ?? '',
    completedRounds: room.completedRounds,
    totalRounds: room.config.rounds,
  });
}
