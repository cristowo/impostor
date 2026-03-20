import { Redis } from '@upstash/redis';
import type { Room } from './game';

export const kv = new Redis({
  url: process.env.pinturillo_lol_irl_KV_REST_API_URL!,
  token: process.env.pinturillo_lol_irl_KV_REST_API_TOKEN!,
});

export const ROOM_TTL = 60 * 30; // 30 minutos

export async function getRoom(roomId: string): Promise<Room | null> {
  return kv.get<Room>(`room:${roomId}`);
}

export async function saveRoom(room: Room): Promise<void> {
  await kv.set(`room:${room.roomId}`, room, { ex: ROOM_TTL });
}
