# WebSocket Chat – Frontend

Realtime chat app (React + Vite + TypeScript) connecting via WebSocket with **Socket.IO**, UI with **Tailwind** and **shadcn/ui**.

## Tech stack

- **React 18** + **TypeScript**
- **Vite**
- **TailwindCSS v4** (@tailwindcss/vite)
- **shadcn/ui** (Radix, Sheet for mobile)
- **react-router-dom** (/, /settings)
- **Zustand** (socket store + settings store + persist)
- **socket.io-client**
- **sonner** (toasts)
- **DiceBear Avataaars** (avatars)

## Structure

```
frontend/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── routes/           # ROUTES + AppRoutes (/, /settings)
│   ├── lib/              # utils, socket-manager, socket/*
│   ├── types/            # user, message, room, socket-events
│   ├── context/          # SocketContext
│   ├── stores/           # settings-store (Zustand + persist)
│   ├── hooks/            # useChatSocketState, useChatActions, useDisplayMessages
│   ├── pages/            # ChatPage, SettingsPage
│   └── components/       # ChatLayout, ChatSidebar, ChatWindow, MessageList, ui/
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Socket layer (production-style)

| Layer | Purpose |
|-------|---------|
| **SocketManager** | Single socket instance, connect/disconnect/emitSafe, avoids duplicate connections on re-mount |
| **Event Bus** | Pub/sub for server events, subscribe via `SocketEventBus.on()` |
| **Socket Store (Zustand)** | State: connected, reconnecting, lastError, queueLength |
| **Message Queue** | When offline: queue messages; flush on reconnect |
| **Offline Cache** | localStorage per channel, fallback when no server data yet |
| **Auto Resync** | On connect: refetch rooms, users, history |

Use `emitSafe(...)` for sending messages so they are queued when offline and sent after reconnect.

## Event middleware (hooks)

Middleware lets you intercept and modify events without touching UI components.

- **Inbound (server → client)**: `SocketEventBus.use((ctx, next) => { ...; next(); })`
  - Can transform payload via `ctx.setPayload(nextPayload)`
  - Can block delivery by not calling `next()`

- **Outbound (client → server)**: `SocketManager.useEmitMiddleware((ctx, next) => { ...; next(); })`
  - Can transform args via `ctx.setArgs(nextArgs)`
  - Can block emit by not calling `next()`

Common use cases: analytics, logging, data normalization, feature flags, rate limiting, payload validation.

## Socket batching (reduce network requests)

To reduce Socket.IO emits, the client batches high-frequency chat emits into a single request:

- **Batch window**: 30ms
- **Batch size**: up to 50 items
- **Batched events**: `message`, `room_message`, `private_message`
- If there is only 1 item in a window, it emits the original event directly to keep latency low.

Batch payload is sent as a single `batch` event:

```json
{ "items": [{ "event": "message", "args": [/* original args */] }] }
```

## Installation

```bash
cd frontend
npm install
```

## Running

- **Development**:

  ```bash
  npm run dev
  ```

  Open **http://localhost:5173**. Backend must be running at `http://localhost:3001`.

- **Build**:

  ```bash
  npm run build
  ```

- **Preview build**:

  ```bash
  npm run preview
  ```

## Routes

- **/** – Chat page (sidebar, rooms, messages, users, private chat).
- **/settings** – Profile, Appearance, Notifications, Privacy, Advanced.

Responsive layout: desktop (sidebar | chat | users); mobile/tablet use Sheet for sidebar and user list.
