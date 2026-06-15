import { NextRequest, NextResponse } from 'next/server';
import { pusherServer } from '@/lib/pusher';
import { getRoom, saveRoom } from '@/lib/redis';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const { playerId } = await request.json();

    const room = await getRoom(roomId);
    if (!room) return NextResponse.json({ error: 'Sala no encontrada' }, { status: 404 });
    if (room.adminId !== playerId) return NextResponse.json({ error: 'Solo el admin puede terminar el juego' }, { status: 403 });

    room.status = 'finished';
    room.currentRound = null;
    await saveRoom(room);

    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    await pusherServer.trigger(`room-${room.roomId}`, 'game-ended', {
      word: null,
      players: sorted,
      winner: sorted[0],
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('end error:', err);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
