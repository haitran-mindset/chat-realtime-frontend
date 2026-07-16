# WeHeyChat — Frontend 🌸

React + Vite frontend cho **WeHeyChat** — giao diện chat realtime với thiết kế pastel cute, glassmorphism, và đầy đủ tính năng: phòng chat, private DM, friend system, room invitation, responsive layout.

---

## ⚙️ Tech stack

| | |
|---|---|
| **Framework** | React 18 + Vite 6 |
| **Language** | TypeScript (strict) |
| **Styling** | **TailwindCSS v4** (CSS-first, không cần `tailwind.config.js`) |
| **UI Primitives** | Radix UI (Avatar, Dialog, DropdownMenu, ScrollArea, Tabs...) |
| **UI Components** | shadcn/ui (Button, Sheet, Card, Input, Textarea...) |
| **Icons** | Lucide React |
| **Fonts** | Comfortaa + Quicksand (Google Fonts) |
| **State** | **Zustand** v5 (socket store + settings store với `persist`) |
| **Routing** | react-router-dom v7 |
| **WebSocket** | socket.io-client 4 |
| **Toasts** | Sonner |
| **Avatars** | DiceBear Avataaars API |
| **Port mặc định** | `5173` |

---

## 📁 Cấu trúc thư mục

```
frontend/
├── src/
│   ├── main.tsx                         # Entry point
│   ├── App.tsx                          # Auth flow: Login → ProfileSetup → Chat
│   ├── index.css                        # Design tokens (CSS vars) + TailwindCSS v4
│   │
│   ├── routes/
│   │   └── index.tsx                    # ROUTES constants + AppRoutes
│   │
│   ├── context/
│   │   └── SocketContext.tsx            # Socket provider (socket, connected, emitSafe)
│   │
│   ├── lib/
│   │   └── socket/                      # Production socket layer
│   │       ├── socket-manager.ts        # Singleton socket instance
│   │       ├── event-bus.ts             # Pub/sub cho server events
│   │       ├── socket-store.ts          # Zustand: connected/reconnecting/queueLength
│   │       ├── message-queue.ts         # Offline message queue (flush on reconnect)
│   │       ├── offline-cache.ts         # localStorage fallback cho messages
│   │       └── index.ts
│   │
│   ├── stores/
│   │   └── settings-store.ts            # Zustand + persist: profile, role, preferences
│   │
│   ├── hooks/
│   │   ├── useChatSocketState.ts        # Rooms, messages, online users, friends state
│   │   ├── useChatActions.ts            # Send message, join/leave room, friend actions...
│   │   ├── useDisplayMessages.ts        # Merge room + private + system messages
│   │   └── index.ts
│   │
│   ├── types/
│   │   ├── user.ts
│   │   ├── message.ts
│   │   ├── room.ts
│   │   └── socket-events.ts
│   │
│   ├── pages/
│   │   ├── ChatPage.tsx                 # Trang chat chính
│   │   └── SettingsPage.tsx             # /settings — Profile, Appearance, Notifications...
│   │
│   └── components/
│       ├── LoginScreen.tsx              # Form đăng nhập (username + password)
│       ├── ProfileSetupScreen.tsx       # Chọn avatar + bio sau khi đăng ký
│       ├── ChatLayout.tsx               # Shell responsive: sidebar | chat | users
│       ├── ChatSidebar.tsx              # Danh sách phòng, bạn bè, room invitations
│       ├── ChatWindow.tsx               # Khu vực chat: header + messages + input
│       ├── MessageList.tsx
│       ├── MessageItem.tsx              # Hiển thị một tin nhắn (avatar + bubble)
│       ├── MessageInput.tsx             # Input gửi tin nhắn
│       ├── OnlineUsersPanel.tsx         # Danh sách user online (sidebar phải)
│       ├── RoomItem.tsx                 # Item phòng trong sidebar (rename, delete, leave)
│       ├── InviteDialog.tsx             # Modal mời bạn / quản lý thành viên phòng
│       └── ui/                          # shadcn/ui primitives
│           ├── button.tsx
│           ├── card.tsx
│           ├── dialog.tsx
│           ├── sheet.tsx                # Drawer cho mobile
│           ├── input.tsx
│           ├── textarea.tsx
│           ├── avatar.tsx
│           ├── dropdown-menu.tsx
│           ├── scroll-area.tsx
│           ├── separator.tsx
│           ├── tabs.tsx
│           └── label.tsx
│
├── index.html
├── package.json
├── vite.config.ts
└── tsconfig.json
```

---

## 🎨 Design system

Toàn bộ màu sắc được định nghĩa qua **CSS custom properties** trong `index.css` và map vào Tailwind utilities qua `@theme inline`. Không có màu hardcode trong components.

| Token | Dùng cho |
|---|---|
| `--background` / `bg-background` | Nền trang |
| `--foreground` / `text-foreground` | Chữ chính |
| `--card` / `bg-card` | Panel, modal, sidebar |
| `--secondary` / `bg-secondary` | Hover state, nền nhạt |
| `--primary` / `bg-primary` | Button, active state, brand color |
| `--muted-foreground` / `text-muted-foreground` | Chữ phụ, placeholder |
| `--border` / `border-border` | Tất cả đường viền |
| `--input` / `bg-input` | Background form fields |
| `--destructive` / `text-destructive` | Error, nguy hiểm |

**Font**: Comfortaa (headings, labels, buttons) + Quicksand (body)  
**Animations**: `.squishy` (spring scale on hover/click), `.bounce-hover`, `.glass-panel` (backdrop-blur)

---

## 🔌 Socket layer

Production-style socket architecture — scalable cho trading, gaming, real-time apps:

| Layer | Mục đích |
|---|---|
| **SocketManager** | Singleton socket instance — tránh duplicate connection khi React re-mount |
| **Event Bus** | Pub/sub cho server events. Components subscribe via `SocketEventBus.on(event, cb)` |
| **Socket Store (Zustand)** | Global state: `connected`, `reconnecting`, `queueLength` — hiển thị trên header |
| **Message Queue** | Khi offline: queue messages; flush khi reconnect |
| **Offline Cache** | Messages persist vào `localStorage` theo từng channel (fallback khi chưa có data từ server) |
| **Auto Resync** | Khi reconnect: tự động refetch rooms, online users, room history |

> Luôn dùng `emitSafe(...)` thay vì `socket.emit(...)` trực tiếp để messages được queue khi offline.

---

## 🛣️ Routes

| Path | Component | Mô tả |
|---|---|---|
| `/` | `ChatPage` | Trang chat chính |
| `/settings` | `SettingsPage` | Profile, Appearance, Notifications, Privacy, Advanced |

**Responsive layout:**
- **Desktop (lg+)**: 3 cột — Sidebar \| Chat \| Online Users
- **Tablet (md)**: 2 cột — Sidebar \| Chat; Users mở qua Sheet drawer
- **Mobile**: Chat only; cả Sidebar và Users mở qua Sheet drawer

---

## ⚙️ Cài đặt & chạy

### 1. Cài dependencies

```bash
npm install
```

### 2. Cấu hình environment (nếu cần)

```bash
cp .env.example .env
```

```env
VITE_SOCKET_URL=http://localhost:3001
```

### 3. Khởi động dev server

```bash
npm run dev
```

Mở **http://localhost:5173** — yêu cầu backend đang chạy tại `http://localhost:3001`.

### 4. Build production

```bash
npm run build
npm run preview   # preview bản build
```
