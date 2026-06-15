import { NextRequest, NextResponse } from 'next/server';
import { pusherServer } from '@/lib/pusher';
import { saveRoom } from '@/lib/redis';
import {
  generateRoomId,
  generatePlayerId,
  shuffleArray,
  type Room,
} from '@/lib/game';

export async function POST(request: NextRequest) {
  try {
    const { playerName, gameMode, rounds, timePerRound } = await request.json();

    if (!playerName?.trim()) {
      return NextResponse.json({ error: 'Nombre requerido' }, { status: 400 });
    }

    const allowedModes = ['lol', 'clash', 'minecraft'];
    if (!allowedModes.includes(gameMode)) {
      return NextResponse.json({ error: 'Modo de juego inválido' }, { status: 400 });
    }

    const roomId = generateRoomId();
    const playerId = generatePlayerId();

    const room: Room = {
      roomId,
      adminId: playerId,
      gameMode,
      status: 'waiting',
      config: {
        rounds: Math.max(1, Math.min(10, Number(rounds) || 3)),
        timePerRound: Math.max(30, Math.min(180, Number(timePerRound) || 60)),
      },
      players: [
        { id: playerId, name: playerName.trim(), score: 0, isAdmin: true },
      ],
      currentRound: null,
      drawerQueue: [],
      completedRounds: 0,
      usedWords: [],
      createdAt: Date.now(),
    };

    await saveRoom(room);

    return NextResponse.json({ roomId, playerId });
  } catch (err) {
    console.error('create error:', err);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
