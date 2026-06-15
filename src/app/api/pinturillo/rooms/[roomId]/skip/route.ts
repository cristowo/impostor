import { NextRequest, NextResponse } from 'next/server';
import { getRoom } from '@/lib/redis';
import { endRound } from '../guess/route';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const { playerId } = await request.json();

    const room = await getRoom(roomId);
    if (!room) return NextResponse.json({ error: 'Sala no encontrada' }, { status: 404 });
    if (!room.currentRound) return NextResponse.json({ error: 'No hay ronda activa' }, { status: 400 });

    const isDrawer = room.currentRound.drawerId === playerId;
    const isAdmin = room.adminId === playerId;
    if (!isDrawer && !isAdmin) {
      return NextResponse.json({ error: 'Solo el dibujante o el admin pueden saltar la ronda' }, { status: 403 });
    }

    await endRound(room);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('skip error:', err);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
