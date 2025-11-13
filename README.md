# AI Booking Assistant Demo

## Overview

AI-powered multilingual booking assistant demo with a Node.js + SQLite backend and a React + Vite frontend. Supports English (en), Twi (tw), Hausa (ha), and Swahili (sw).

## Tech Stack

- Backend: Node.js 20, Express, SQLite (knex), JWT, CORS
- Frontend: React + Vite, TailwindCSS, react-i18next
- Optional voice: Web Speech API for TTS and speech recognition; MediaRecorder for audio capture
- NLU: Simple rules per language with synonyms and regex

## Setup

1. Open two terminals.
2. Backend:
   - `cd backend`
   - `npm install`
   - Copy `.env.example` to `.env` and adjust if needed
   - `npm run seed`
   - `npm run dev` (runs on `http://localhost:4000`)
3. Frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev` (opens `http://localhost:5173`)

## Features

- Chat UI with language switcher (en/tw/ha/sw)
- Booking flow: create, list, modify, cancel
- Admin dashboard: view conversations, bookings, analytics, and send takeover messages
- Basic JWT login (`admin`/`admin`)

## API

- `GET /api/health`
- `POST /api/admin/login` -> `{ token }`
- `GET /api/services`
- `POST /api/bookings`
- `GET /api/bookings?status=&serviceType=&date=`
- `PATCH /api/bookings/:id`
- `POST /api/conversations` -> `{ id, greeting }`
- `GET /api/conversations` (admin)
- `GET /api/conversations/:id/messages` (admin)
- `POST /api/admin/conversations/:id/message` (admin)
- `GET /api/admin/analytics/summary` (admin)

## Demo Script

Start both servers and open the frontend.

### English (en)

1. Select `English`, click `Start Conversation`.
2. Type: `I want to book a haircut`
3. Bot asks date: type `2025-12-10`
4. Bot asks time: type `10:30`
5. Bot asks people: type `1`
6. Bot shows confirm; next message will create booking and show `ID`.
7. Quick actions:
   - `Check availability`
   - `Cancel booking id <ID>`
   - `Change date to 2025-12-12`

### Twi (tw)

1. Select `Twi`, `Start Conversation`.
2. Type: `Me pɛ bɔ booking ti twata`
3. Provide: `2025-12-10`, then `10:30`, then `1`

### Hausa (ha)

1. Select `Hausa`, `Start Conversation`.
2. Type: `Ina so yi ajiyar yanke gashi`
3. Provide: `2025-12-10`, `10:30`, `1`

### Swahili (sw)

1. Select `Swahili`, `Start Conversation`.
2. Type: `Nataka kuhifadhi kunyoa`
3. Provide: `2025-12-10`, `10:30`, `1`

### Admin Dashboard

1. Open `Admin` tab.
2. Login with `admin` / `admin`.
3. View conversations list; click any to see transcript.
4. View bookings table.
5. See analytics.
6. Use `Take Over` to send admin message to a selected conversation.

## Notes

- Voice TTS requires browser SpeechSynthesis.
- Speech recognition uses `webkitSpeechRecognition` where available.
- Data stored in `backend/data.db` (SQLite). This is demo-only.