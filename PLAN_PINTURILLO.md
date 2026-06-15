# Plan de Implementación: Pinturillo (modo vida real)

## Concepto

Juego de dibujo y adivinanza para jugar en persona: **uno dibuja en una pizarra física**, los demás escriben en sus celulares lo que creen que es. El celular del dibujante muestra la palabra secreta y controla el temporizador.

---

## Tecnologías

### El problema: Vercel es serverless
Vercel no soporta WebSockets persistentes nativos. Se necesita un servicio externo de tiempo real.

### Stack elegido

| Capa | Tecnología | Por qué |
|---|---|---|
| Real-time (WebSocket) | **Pusher Channels** | Free tier generoso (200 conexiones concurrentes), integración trivial con Next.js serverless, reconexión automática |
| Estado de sala | **Upstash Redis** (Vercel KV) | Serverless Redis, perfecto para Vercel, TTL nativo para expiración de salas |
| Backend | **Next.js API Routes** | Ya está en el proyecto |
| Frontend | **React + Tailwind** | Ya está en el proyecto |
| Persistencia cliente | **localStorage** | Para recuperar sesión si el celular se bloquea |

### Por qué no Socket.io
Requiere un servidor Node.js persistente — incompatible con Vercel serverless.

---

## Flujo de juego

```
[Admin crea sala] → código de 6 letras
[Jugadores se unen] → ingresan código + nombre
[Admin configura] → modo (LoL/Clash/Minecraft/Custom), rondas, segundos por ronda
[Admin inicia juego]
    └─ Sistema elige palabra aleatoria
    └─ La palabra aparece SOLO en el celular del dibujante
    └─ Dibujante va a la pizarra y toca "Empezar ronda"
    └─ Timer inicia para TODOS (sincronizado via Pusher)

    [Durante la ronda]
    ├─ Al 50% del tiempo → se revela una letra (ej: _ _ A _ _ _)
    ├─ Al 66% del tiempo → se revela otra letra (ej: _ _ A _ I _)
    ├─ Jugadores escriben intentos en el chat
    ├─ Si el intento es correcto:
    │   ├─ El jugador recibe puntos según velocidad
    │   ├─ Se muestra "✓ [nombre] adivinó!" en el chat
    │   └─ El dibujante recibe puntos por cada acierto
    └─ La ronda termina cuando: tiempo agota O todos adivinaron

[Fin de ronda] → tabla de puntajes
[Siguiente ronda] → nuevo dibujante (turno rotativo)
[Fin del juego] → leaderboard final
```

---

## Sistema de puntaje

```
TIEMPO TOTAL: T segundos
TIEMPO TRANSCURRIDO al adivinar: t segundos

Puntos del adivinador = round(1000 * (1 - t/T) * 0.8) + 200
  → Mínimo: 200 pts (si adivina al final)
  → Máximo: ~1000 pts (si adivina al inicio)

Puntos del dibujante = 100 * (cantidad de jugadores que adivinaron)
  → Si nadie adivina: 0 pts

Si nadie adivina: nadie gana puntos esa ronda.
```

---

## Sistema de pistas (letras)

La palabra se muestra como guiones: `_ _ _ _ _ _`

- Al llegar al **50% del tiempo**: se revela **1 letra** (posición aleatoria)
- Al llegar al **66% del tiempo**: se revela **1 letra más** (posición diferente)

```
Ejemplo: "Yasuo" (5 letras), tiempo 60s
- t=0s   → _ _ _ _ _
- t=30s  → _ _ _ U _   (50% del tiempo)
- t=40s  → Y _ _ U _   (66% del tiempo)
```

Las pistas se emiten via Pusher a todos los jugadores excepto al dibujante (que ya ve la palabra completa).

---

## Persistencia de sesión (celular bloqueado)

Estrategia de recuperación sin login:

```
Al unirse a sala:
  localStorage.set({ roomId, playerName, playerId: uuid() })

Al abrir/reabrir la app:
  1. Leer localStorage
  2. Si hay roomId guardado → GET /api/rooms/[roomId]
  3. Si la sala existe y el playerId está registrado → reconectar
  4. Pusher reconecta automáticamente al canal
  5. Redis devuelve el estado actual: puntajes, ronda actual, tiempo restante

Sala expira en Redis:
  - TTL de 30 min sliding (se renueva con cada evento)
  - O cuando el admin llama a POST /api/rooms/[roomId]/end
```

---

## Estructura de archivos

```
src/
├── app/
│   ├── page.tsx                          (juego impostor - sin cambios)
│   ├── pinturillo/
│   │   ├── page.tsx                      (landing: crear/unirse a sala)
│   │   └── [roomId]/
│   │       ├── page.tsx                  (sala de juego)
│   │       ├── DrawerView.tsx            (vista del dibujante: palabra + timer)
│   │       └── GuesserView.tsx           (vista del adivinador: chat + timer)
│   └── api/
│       ├── rooms/
│       │   ├── create/route.ts           (POST: crear sala)
│       │   ├── join/route.ts             (POST: unirse a sala)
│       │   └── [roomId]/
│       │       ├── route.ts              (GET: estado de sala)
│       │       ├── start/route.ts        (POST: iniciar juego)
│       │       ├── round/route.ts        (POST: iniciar ronda - solo dibujante)
│       │       ├── guess/route.ts        (POST: enviar intento)
│       │       └── end/route.ts          (POST: terminar juego - solo admin)
│       └── pusher/
│           └── auth/route.ts             (auth para canales privados Pusher)
└── lib/
    ├── words.ts                          (re-exporta listas de LoL, Clash, Minecraft)
    ├── redis.ts                          (cliente Upstash Redis)
    └── pusher.ts                         (cliente Pusher servidor)
```

---

## Eventos Pusher (canal: `room-[roomId]`)

| Evento | Quién lo emite | Datos |
|---|---|---|
| `player-joined` | Servidor | `{ playerId, playerName, players[] }` |
| `player-left` | Servidor | `{ playerId }` |
| `game-started` | Servidor | `{ rounds, timePerRound, gameMode }` |
| `round-started` | Servidor | `{ roundNumber, drawerId, drawerName, totalTime }` |
| `word-for-drawer` | Servidor (canal privado) | `{ word }` — solo al dibujante |
| `timer-tick` | Servidor (cada 1s) | `{ timeLeft }` |
| `hint-revealed` | Servidor | `{ pattern: "_ _ A _ _" }` |
| `guess-correct` | Servidor | `{ playerName, pointsEarned, pattern: "YASUO" }` |
| `guess-incorrect` | Servidor | `{ playerName, guess }` |
| `round-ended` | Servidor | `{ word, scores[] }` |
| `game-ended` | Servidor | `{ finalScores[], winner }` |

---

## Esquema de datos en Redis

```json
// Key: room:[roomId]  (TTL: 30 min, se renueva con actividad)
{
  "roomId": "ABC123",
  "adminId": "uuid",
  "gameMode": "lol",
  "status": "waiting" | "playing" | "finished",
  "config": {
    "rounds": 5,
    "timePerRound": 60
  },
  "players": [
    { "id": "uuid", "name": "Cris", "score": 0, "isAdmin": true }
  ],
  "currentRound": {
    "number": 1,
    "drawerId": "uuid",
    "word": "Yasuo",
    "startedAt": 1234567890,
    "guessedBy": ["uuid1"],
    "hintsRevealed": 1,
    "pattern": "_ _ _ u _"
  },
  "roundHistory": [],
  "createdAt": 1234567890,
  "lastActivityAt": 1234567890
}
```

---

## Variables de entorno necesarias

```env
# Pusher
PUSHER_APP_ID=
PUSHER_KEY=
PUSHER_SECRET=
PUSHER_CLUSTER=
NEXT_PUBLIC_PUSHER_KEY=
NEXT_PUBLIC_PUSHER_CLUSTER=

# Upstash Redis (Vercel KV)
KV_REST_API_URL=
KV_REST_API_TOKEN=
```

---

## Pasos de implementación

### Fase 1 — Infraestructura
- [ ] Crear cuenta Pusher (free tier) y obtener credenciales
- [ ] Crear Vercel KV (Upstash Redis) desde el dashboard de Vercel
- [ ] Instalar dependencias: `pusher`, `pusher-js`, `@vercel/kv`
- [ ] Crear `lib/redis.ts` y `lib/pusher.ts`
- [ ] Crear `lib/words.ts` (re-exportar listas de page.tsx)

### Fase 2 — API Backend
- [ ] `POST /api/rooms/create` — genera roomId, guarda en Redis
- [ ] `POST /api/rooms/join` — agrega jugador a sala
- [ ] `GET /api/rooms/[roomId]` — devuelve estado para reconexión
- [ ] `POST /api/rooms/[roomId]/start` — inicia juego, elige primer dibujante
- [ ] `POST /api/rooms/[roomId]/round` — dibujante inicia ronda, arranca timer server-side
- [ ] `POST /api/rooms/[roomId]/guess` — valida intento, calcula puntos, emite evento
- [ ] `POST /api/rooms/[roomId]/end` — admin termina el juego
- [ ] `POST /api/pusher/auth` — auth para canales privados

### Fase 3 — Frontend
- [ ] `pinturillo/page.tsx` — pantalla crear/unirse (entrada de código + nombre)
- [ ] `pinturillo/[roomId]/page.tsx` — sala de espera + lógica de reconexión
- [ ] `DrawerView.tsx` — muestra palabra, botón "Empezar ronda", timer, puntajes
- [ ] `GuesserView.tsx` — chat de intentos, pistas animadas, timer
- [ ] Lógica de persistencia con localStorage

### Fase 4 — Timer y pistas
- [ ] Timer server-side: al iniciar ronda, guardar `startedAt` en Redis
- [ ] Clientes calculan `timeLeft = timePerRound - (now - startedAt)`
- [ ] Servidor evalúa pistas en `/api/rooms/[roomId]/guess` y en un cron o en cada guess
- [ ] Emitir `hint-revealed` via Pusher cuando corresponda

### Fase 5 — Pulido
- [ ] Manejo de admin que se va (promover nuevo admin)
- [ ] Animaciones de acierto
- [ ] Navegación desde página principal del impostor

---

## Notas importantes

- **El timer es cliente**: cada dispositivo corre su propio countdown basado en `startedAt` del servidor. No hay `timer-tick` por evento (ahorra créditos de Pusher). El servidor es la fuente de verdad.
- **Palabra al dibujante**: se envía vía Pusher a un canal privado `private-drawer-[playerId]` o simplemente desde la API al momento de iniciar ronda (el dibujante hace el POST y recibe la palabra en la respuesta).
- **Las listas de palabras** (LOL_CHAMPIONS, CLASH_ROYALE_CARDS, etc.) se moverán a `lib/words.ts` para ser compartidas entre ambos juegos.
- **Código de sala**: 6 caracteres alfanuméricos en mayúsculas (ej: `XK4T2M`), fácil de dictar en persona.
