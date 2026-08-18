# Nova — AI Customer Support Chatbot

A full AI-powered customer support assistant. Customers chat with **Nova**, an AI backed by
Google's free **Gemini API**, which answers from a knowledge base you manage in an admin
console. When a customer needs a human, they can hand off and a ticket is created for your team.

- **Backend** — Python (FastAPI), SQLite persistence, streaming answers
- **Frontend** — React + Vite + TypeScript + Tailwind CSS v4 + Motion
- **AI** — Google `gemini-3.6-flash` via the free tier (no API costs, no credit card)

---

## Features

- Streamed replies with a typing indicator (SSE)
- Conversation history persisted to SQLite; sidebar shows past chats
- Handoff to a human → creates a support ticket
- Admin console (password-gated): manage the knowledge base Q&As, review conversations, resolve tickets
- Polished dark UI: aurora gradients, animated presence orb, glass surfaces, motion everywhere

## Prerequisites

| Tool    | Version      | Check        |
| ------- | ------------ | ------------ |
| Python  | 3.11+        | `python --version` |
| Node.js | 18+          | `node --version`   |
| npm     | any recent   | `npm --version`    |

## 1. Get a free Gemini API key

1. Go to <https://aistudio.google.com/app/apikey> and sign in with a Google account.
2. Click **Create API key**.
3. Copy the key — **free tier**, ~1,500 requests/day, no card required.

## 2. Setup

```powershell
# from the project root
Copy-Item backend\.env.example backend\.env
```

Then open `backend/.env` and paste your key:

```
GEMINI_API_KEY=your-key-here
```

Optionally change the brand name (shown to customers) and the admin password.

## 3. Run

```powershell
pip install -r backend/requirements.txt
cd backend
python -m app.seed                 # load sample FAQs
.\..\run.ps1                       # starts backend (:8000) + frontend (:5173)
```

Or start the two processes yourself:

```bash
cd backend
pip install -r requirements.txt
python -m app.seed               # seed sample FAQs
python -m uvicorn app.main:app --reload --port 8000
```

```bash
cd frontend
npm install
npm run dev                      # http://localhost:5173 (proxies /api to :8000)
```

Then open:

- **Chat app** — <http://localhost:5173>
- **Admin console** — <http://localhost:5173/#/admin> (password: `admin123`, change it in `backend/.env`)

> The first message with no API key returns a friendly notice explaining how to add one —
> no crashes, just a prompt.

## Add your own content

1. Open the **Admin console** → *Knowledge base*.
2. Add/edit/delete question-answer pairs under categories like *Orders*, *Shipping*, *Returns*.
3. Nova answers from these on every chat. Empty the list and Nova becomes a general assistant
   that still points customers toward the human handoff.

To seed different starter content, edit `backend/app/seed.py`.

## Design tokens

Branding lives in `frontend/src/index.css` (`@theme`) and `backend/.env`:

| Token          | Value      | Used for              |
| -------------- | ---------- | --------------------- |
| `--color-ink`  | `#0a0c16`  | page background       |
| `--color-viola`| `#8b7bff`  | primary accent        |
| `--color-aqua` | `#3ee6c2`  | secondary accent      |
| `--color-ember`| `#ffd9a0`  | live/status accent    |
| fonts          | Space Grotesk + Manrope | display / body |

The orb avatar, gradient, and font names live in one place each, so rebranding is quick.

## API overview

| Method | Endpoint                       | Auth    | Purpose                          |
| ------ | ------------------------------ | ------- | -------------------------------- |
| POST   | `/api/chat`                    | public  | Stream an answer (SSE)           |
| GET    | `/api/conversations`           | public  | Conversation list                |
| GET    | `/api/conversations/{id}`      | public  | Full thread                      |
| GET    | `/api/knowledge`               | public  | Read knowledge base              |
| POST/PUT/DELETE | `/api/knowledge[/{id}]` | admin | Manage Q&As                   |
| POST   | `/api/tickets`                 | public  | Human handoff                    |
| GET/PATCH | `/api/tickets[/{id}]`       | admin   | Review / resolve tickets         |

Admin auth uses an `X-Admin-Token` header matching `ADMIN_PASSWORD` in `.env`.

## Troubleshooting

- **Frontend can't reach the API** — make sure the backend is running on port 8000.
- **Answer mentions a missing API key** — add `GEMINI_API_KEY` to `backend/.env` and restart.
- **Ports busy** — change `--port 8000` in `run.ps1` / `run.sh` and the proxy target in
  `frontend/vite.config.ts`.
