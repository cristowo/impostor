import { NextRequest, NextResponse } from 'next/server';
import { pusherServer } from '@/lib/pusher';
import { getRoom, saveRoom } from '@/lib/redis';
import { shuffleArray } from '@/lib/game';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const { playerId } = await request.json();

    const room = await getRoom(roomId);
    if (!room) return NextResponse.json({ error: 'Sala no encontrada' }, { status: 404 });
    if (room.adminId !== playerId) return NextResponse.json({ error: 'Solo el admin puede iniciar' }, { status: 403 });
    if (room.status !== 'waiting') return NextResponse.json({ error: 'El juego ya comenzó' }, { status: 400 });
    if (room.players.length < 2) return NextResponse.json({ error: 'Se necesitan al menos 2 jugadores' }, { status: 400 });

    room.status = 'playing';
    room.completedRounds = 0;
    room.drawerQueue = shuffleArray(room.players.map(p => p.id));

    await saveRoom(room);

    await pusherServer.trigger(`room-${room.roomId}`, 'game-started', {
      gameMode: room.gameMode,
      config: room.config,
      players: room.players,
      firstDrawerId: room.drawerQueue[0],
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('start error:', err);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
