# JARVIS — Just A Rather Very Intelligent System

```
  ██╗ █████╗ ██████╗ ██╗   ██╗██╗███████╗
  ██║██╔══██╗██╔══██╗██║   ██║██║██╔════╝
  ██║███████║██████╔╝██║   ██║██║███████╗
  ██║██╔══██║██╔══██╗╚██╗ ██╔╝██║╚════██║
  ██║██║  ██║██║  ██║ ╚████╔╝ ██║███████║
  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝  ╚═══╝  ╚═╝╚══════╝
                                    v2.0
```

> Advanced AI-powered desktop assistant inspired by Iron Man. Futuristic HUD interface, multi-model AI, full PC control, and remote access from any device.

---

## Features

- **Cinematic HUD Interface** — Iron Man-style glassmorphism, neon glow effects, animated boot sequence
- **Multi-Model AI** — OpenAI GPT-4o, Claude Opus/Sonnet, Google Gemini, Ollama (local)
- **Voice Control** — Wake word detection, speech-to-text, text-to-speech
- **Full PC Control** — Launch apps, kill processes, media control, screenshots, power management
- **System Monitor** — Real-time CPU, RAM, GPU, network, disk, battery via WebSocket
- **Smart Automations** — Cron schedules, keyword triggers, action chains
- **File Explorer** — Browse, upload, download, manage files
- **Command Terminal** — Retro-futuristic shell with history
- **JWT Security** — Role-based access, admin confirmations for critical actions
- **PostgreSQL** — Production-grade database with Alembic migrations
- **Docker Ready** — Full containerized deployment
- **Electron App** — Desktop app with system tray, global shortcuts

---

## Stack

| Layer | Technology |
|---|---|
| Backend | FastAPI, Python 3.11, SQLAlchemy 2.0 |
| Database | PostgreSQL 16, Alembic migrations |
| Frontend | React 18, Tailwind CSS, Framer Motion |
| Desktop | Electron 27 |
| AI | Anthropic Claude, OpenAI, Gemini, Ollama |
| Voice | OpenAI Whisper, edge-tts |
| Real-time | WebSockets |
| Auth | JWT, bcrypt |

---

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 14+ (running locally)

### 1. Clone and Install

```bash
# Windows
.\scripts\install.ps1

# Linux/Mac
chmod +x scripts/install.sh && ./scripts/install.sh
```

### 2. Configure PostgreSQL

```sql
-- In pgAdmin or psql:
CREATE USER jarvis WITH PASSWORD 'jarvis2024';
CREATE DATABASE jarvis_db OWNER jarvis;
```

### 3. Configure Environment

Edit `backend/.env`:

```env
OWNER_NAME=Your Name
DATABASE_URL=postgresql://jarvis:jarvis2024@localhost:5432/jarvis_db
ANTHROPIC_API_KEY=sk-ant-...
ADMIN_PASSWORD=your_secure_password
```

### 4. Start JARVIS

```bash
# Windows
.\scripts\start.ps1

# Linux/Mac
./scripts/start.sh
```

Open **http://localhost:5173** — login with `admin` / your `ADMIN_PASSWORD`.

---

## Manual Setup

### Backend

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# Linux:   source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Electron (Desktop App)

```bash
cd frontend
npm run electron:dev
```

---

## API Documentation

Visit **http://localhost:8000/docs** for the interactive Swagger UI.

### Key Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/api/v1/auth/login` | Authenticate |
| GET | `/api/v1/system/stats` | System stats |
| WS | `/api/v1/system/ws/system` | Live stats stream |
| POST | `/api/v1/ai/chat` | Chat with AI |
| GET | `/api/v1/ai/models` | Available models |
| POST | `/api/v1/commands/execute` | Run a command |
| POST | `/api/v1/ai/voice/transcribe` | Speech to text |

---

## Project Structure

```
JARVIS/
├── backend/
│   ├── app/
│   │   ├── core/         # Config, security, events, logging
│   │   ├── models/       # SQLAlchemy models (PostgreSQL)
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── repositories/ # Data access layer
│   │   ├── services/     # Business logic (AI, system, voice...)
│   │   ├── api/v1/       # REST endpoints + WebSocket
│   │   └── main.py       # FastAPI app
│   ├── alembic/          # Database migrations
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/   # HUD, Dashboard, AI, Layout...
│   │   ├── pages/        # Dashboard, AI, System, Terminal...
│   │   ├── store/        # Zustand state management
│   │   ├── services/     # API client + WebSocket
│   │   ├── hooks/        # useWebSocket, useVoice...
│   │   └── utils/        # Formatters, constants
│   ├── electron/         # Desktop app shell
│   └── package.json
├── docker-compose.yml
├── scripts/              # install.ps1, start.ps1, install.sh
└── .env.example
```

---

## Database Migrations

```bash
cd backend
# Create a migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback
alembic downgrade -1
```

---

## Roadmap

| Phase | Status | Description |
|---|---|---|
| Phase 1 | ✅ MVP | Core system, AI chat, system monitor, terminal |
| Phase 2 | 🔄 | Advanced AI memory, context awareness, habit learning |
| Phase 3 | 📋 | Mobile PWA, push notifications, remote control |
| Phase 4 | 📋 | Smart automations, Arduino/RPi integration |
| Phase 5 | 📋 | Computer vision, facial recognition, gesture control |

---

## Default Credentials

| Field | Value |
|---|---|
| Username | `admin` |
| Password | value of `ADMIN_PASSWORD` in `.env` (default: `jarvis2024`) |

**Change the default password immediately in production.**

---

## Security Notes

- JWT tokens expire after 24 hours (configurable)
- Shell commands require admin role
- Dangerous command patterns are blocked automatically
- All file operations are sandboxed to user home directory
- Power actions require admin role

---

## License

MIT — Built with purpose. Inspired by Iron Man.
