import { NextRequest, NextResponse } from 'next/server';
import { pusherServer } from '@/lib/pusher';
import { getRoom, saveRoom } from '@/lib/redis';
import { generatePlayerId, sanitizeRoom } from '@/lib/game';

export async function POST(request: NextRequest) {
  try {
    const { roomId, playerName, playerId: existingId } = await request.json();

    if (!roomId?.trim() || !playerName?.trim()) {
      return NextResponse.json({ error: 'roomId y nombre requeridos' }, { status: 400 });
    }

    const room = await getRoom(roomId.toUpperCase().trim());
    if (!room) {
      return NextResponse.json({ error: 'Sala no encontrada' }, { status: 404 });
    }

    // Reconexión: el jugador ya existe
    if (existingId) {
      const existing = room.players.find(p => p.id === existingId);
      if (existing) {
        return NextResponse.json({ playerId: existingId, room: sanitizeRoom(room) });
      }
    }

    if (room.status !== 'waiting') {
      return NextResponse.json({ error: 'El juego ya comenzó' }, { status: 400 });
    }

    if (room.players.length >= 20) {
      return NextResponse.json({ error: 'Sala llena' }, { status: 400 });
    }

    const playerId = generatePlayerId();
    const newPlayer = { id: playerId, name: playerName.trim(), score: 0, isAdmin: false };
    room.players.push(newPlayer);

    await saveRoom(room);

    await pusherServer.trigger(`room-${room.roomId}`, 'player-joined', {
      player: newPlayer,
      players: room.players,
    });

    return NextResponse.json({ playerId, room: sanitizeRoom(room) });
  } catch (err) {
    console.error('join error:', err);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
