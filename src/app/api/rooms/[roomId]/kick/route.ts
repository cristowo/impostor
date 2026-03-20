import { NextRequest, NextResponse } from 'next/server';
import { pusherServer } from '@/lib/pusher';
import { getRoom, saveRoom } from '@/lib/redis';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const { playerId, targetId } = await request.json();

    const room = await getRoom(roomId);
    if (!room) return NextResponse.json({ error: 'Sala no encontrada' }, { status: 404 });
    if (room.adminId !== playerId) return NextResponse.json({ error: 'Solo el admin puede expulsar' }, { status: 403 });
    if (room.status !== 'waiting') return NextResponse.json({ error: 'Solo se puede expulsar en el lobby' }, { status: 400 });
    if (targetId === playerId) return NextResponse.json({ error: 'No puedes expulsarte a ti mismo' }, { status: 400 });

    room.players = room.players.filter(p => p.id !== targetId);
    await saveRoom(room);

    await pusherServer.trigger(`room-${room.roomId}`, 'player-left', { playerId: targetId });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('kick error:', err);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
