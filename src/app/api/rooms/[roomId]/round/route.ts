import { NextRequest, NextResponse } from 'next/server';
import { pusherServer } from '@/lib/pusher';
import { getRoom, saveRoom } from '@/lib/redis';
import { buildRoundPatterns, shuffleArray } from '@/lib/game';
import { WORD_LISTS, getRandomWord } from '@/lib/words';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const { playerId } = await request.json();

    const room = await getRoom(roomId);
    if (!room) return NextResponse.json({ error: 'Sala no encontrada' }, { status: 404 });
    if (room.status !== 'playing') return NextResponse.json({ error: 'El juego no está activo' }, { status: 400 });
    if (room.currentRound) return NextResponse.json({ error: 'Ya hay una ronda activa' }, { status: 400 });

    // Solo el siguiente dibujante puede iniciar la ronda
    const nextDrawerId = room.drawerQueue[0];
    if (nextDrawerId !== playerId) {
      return NextResponse.json({ error: 'No es tu turno de dibujar' }, { status: 403 });
    }

    const word = getRandomWord(room.gameMode, room.usedWords);
    const startedAt = Date.now();
    const { basePattern, hint1, hint2 } = buildRoundPatterns(word, startedAt, room.config.timePerRound);

    const roundNumber = room.completedRounds * room.players.length +
      (room.players.length - room.drawerQueue.length + 1);

    room.currentRound = {
      number: roundNumber,
      drawerId: playerId,
      word,
      startedAt,
      totalTime: room.config.timePerRound,
      guessedBy: [],
      basePattern,
      hint1,
      hint2,
    };
    room.usedWords.push(word);
    room.drawerQueue = room.drawerQueue.slice(1); // pop front

    await saveRoom(room);

    const drawer = room.players.find(p => p.id === playerId);

    await pusherServer.trigger(`room-${room.roomId}`, 'round-started', {
      roundNumber,
      drawerId: playerId,
      drawerName: drawer?.name ?? '',
      wordPattern: basePattern,
      wordLength: word.replace(/ /g, '').length,
      totalTime: room.config.timePerRound,
      startedAt,
      hint1: { revealAt: hint1.revealAt, pattern: hint1.pattern },
      hint2: { revealAt: hint2.revealAt, pattern: hint2.pattern },
    });

    // Solo el dibujante recibe la palabra en la respuesta HTTP
    return NextResponse.json({ word, startedAt, basePattern, hint1, hint2 });
  } catch (err) {
    console.error('round error:', err);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
