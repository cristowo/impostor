import { NextRequest, NextResponse } from 'next/server';
import { getRoom } from '@/lib/redis';
import { sanitizeRoom } from '@/lib/game';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const playerId = request.nextUrl.searchParams.get('playerId');

    const room = await getRoom(roomId.toUpperCase());
    if (!room) {
      return NextResponse.json({ error: 'Sala no encontrada' }, { status: 404 });
    }

    const sanitized = sanitizeRoom(room);

    // Si el que consulta es el dibujante actual, devolver la palabra también
    if (
      playerId &&
      room.currentRound &&
      room.currentRound.drawerId === playerId
    ) {
      return NextResponse.json({ room: sanitized, word: room.currentRound.word });
    }

    return NextResponse.json({ room: sanitized });
  } catch (err) {
    console.error('getRoom error:', err);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
