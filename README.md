# 🚀 LinguaBridge AI

> **"Speak naturally. Be understood everywhere."**  
> Real-time multilingual speech communication platform with sub-400ms neural translation, interactive 3D hero visualization, dedicated AI Interview Practice mode, and human-centered AI ethics.

---

## 📖 1. Product Overview

**LinguaBridge AI** is a real-time multilingual speech communication platform engineered to empower users to communicate across languages during live conversations, interviews, meetings, and practice sessions.

### Core Workflow Example:
1. **Speaker speaks Kannada (ಕನ್ನಡ)** &rarr; Microphone captures acoustic stream via Web Audio API.
2. **Real-time Speech-to-Text** decodes phonetic speech with script detection.
3. **Neural Translation Bridge** translates Kannada &rarr; English with idiom and context preservation.
4. **Natural Text-to-Speech** synthesizes crisp English audio delivered to the conversation partner.
5. **Reverse Direction**: English listener responds &rarr; translated into Kannada text and synthesized voice.

### 🛡️ Ethical Product Principle
> **"LinguaBridge translates your speech. It does not generate or impersonate your answers."**
- Unlike deceptive AI interview helpers, LinguaBridge is a **communication and translation bridge**.
- Features a dedicated **AI Interview Practice Sandbox** for safe mock preparation with post-session language feedback scorecards (Grammar, Vocabulary, Clarity, and Cadence).

---

## ⚡ 2. Key Features

- 🎙️ **Live Translator Room (`/translator`)**: Split-screen "You" vs "Listener" real-time communication room with animated microphone button, dynamic audio level waveforms, language swap, and latency tracking.
- 🌐 **18+ Regional & Global Languages (`/languages`)**: Full support for Indian languages (Kannada, Hindi, Telugu, Tamil, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Urdu) and international languages (Spanish, French, German, Japanese, Korean, Arabic).
- 🎯 **AI Interview Practice Mode (`/interview-practice`)**: Video-call inspired interview simulator with role configuration (Software Engineer, PM, Data Scientist), live translation, and post-session language assessment.
- 🧊 **3D Hero Language Bridge**: Two floating language spheres (Kannada ⇄ English) connected by an animated energy bridge and particle stream built with React Three Fiber and Three.js.
- 📊 **Real-time Analytics (`/analytics`)**: Interactive volume charts, latency percentiles, language distribution, and accuracy telemetry.
- 🔒 **Privacy-First Ephemeral Audio**: Zero persistent retention of raw microphone audio recordings by default. Instant 1-click history purge in Settings.
- 🛠️ **Admin Dashboard (`/admin`)**: Active AI provider health monitoring (OpenAI, Google Cloud, Azure), latency tracking, and masked API key rotation (`••••••••1234`).
- 🤖 **Zero-Configuration Demo Mode**: Operates out-of-the-box with browser Web Speech API and offline dictionary fallbacks when external API keys are not supplied.

---

## 🧱 3. Architecture & Tech Stack

### Frontend:
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom deep-dark palette (`#07080D`, `#0D101A`, cyan, electric blue, violet)
- **3D Graphics**: Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`)
- **Audio Capture**: Web Audio API (`AudioContext`, `AnalyserNode`, `getUserMedia`)
- **Icons**: Lucide React
- **Animations**: CSS animations with reduced-motion accessibility support

### Backend:
- **Runtime**: Node.js Next.js API Routes (`app/api/*`)
- **ORM & Database**: Prisma ORM with SQLite (local development) and PostgreSQL (production)
- **AI Provider Abstraction Layer**:
  - `services/speech/SpeechProvider.ts` (OpenAI Whisper, Browser Web Speech, Demo Engine)
  - `services/translation/TranslationProvider.ts` (OpenAI GPT-4o, Google Translate, Contextual Demo Engine)
  - `services/tts/TTSProvider.ts` (OpenAI TTS, Google Cloud TTS, Azure Speech, Web Speech Synthesis)
  - `services/interview/InterviewService.ts` (Dynamic question bank & language feedback evaluator)

---

## 📁 4. Project Directory Structure

```
linguabridge-ai/
├── app/
│   ├── api/
│   │   ├── admin/providers/       # Provider health & key rotation
│   │   ├── analytics/              # Aggregated metrics API
│   │   ├── auth/login/             # Session & demo user authentication
│   │   ├── feedback/               # User feedback API
│   │   ├── interview/              # Interview start, message, and end endpoints
│   │   ├── languages/              # Languages & voice catalog
│   │   ├── session/                # Session creation, history, and deletion
│   │   ├── speech/                 # STT transcribe & TTS synthesize
│   │   └── translation/translate/  # Core translation endpoint
│   ├── admin/                      # Admin dashboard
│   ├── analytics/                  # Telemetry & charts
│   ├── dashboard/                  # User hub & quick launchers
│   ├── features/                   # Platform features breakdown
│   ├── history/                    # Re-export of session history
│   ├── how-it-works/               # Interactive 4-step pipeline simulator
│   ├── interview-practice/         # Dedicated AI Interview sandbox
│   ├── languages/                  # Searchable language catalog & voice testing
│   ├── login/ & signup/            # Auth pages with 1-click Demo logins
│   ├── pricing/                    # Subscription tiers & feature matrix
│   ├── privacy/ & terms/           # Ethical AI notices & audio policies
│   ├── sessions/                   # Full transcript logs, export & purge
│   ├── settings/                   # Audio parameters, pitch/speed, and privacy
│   ├── translator/                 # Flagship Live Translation Room
│   ├── globals.css                 # Glassmorphic utilities & glow tokens
│   ├── layout.tsx                  # Root layout & SEO Open Graph metadata
│   └── page.tsx                    # Landing page with 3D bridge & live demo
├── components/
│   ├── hero/
│   │   ├── ThreeBridge.tsx         # 3D R3F Language Bridge with fallback
│   │   └── HeroLiveDemo.tsx        # Interactive hero translation widget
│   ├── layout/
│   │   ├── Navbar.tsx              # Sticky glass navbar with mobile drawer
│   │   └── Footer.tsx              # Platform links & privacy notices
│   └── ui/
│       ├── Button.tsx              # Glow, secondary, and glass button variants
│       └── GlassCard.tsx           # Reusable glassmorphic cards
├── hooks/
│   └── useSpeechPipeline.ts        # Web Audio capture, STT, and speech synthesis hook
├── lib/
│   ├── languages.ts                # 18+ supported languages & neural voice registry
│   ├── mockDb.ts                   # Realistic sessions, telemetry, and metrics
│   ├── prisma.ts                   # Prisma client singleton
│   └── utils.ts                    # Class name merging & formatting
├── prisma/
│   └── schema.prisma               # 15+ models (User, Session, Interview, etc.)
├── scripts/
│   └── seed.mjs                    # Database seeder with sample Kannada/English logs
├── services/
│   ├── speech/SpeechProvider.ts    # STT abstraction layer
│   ├── translation/TranslationProvider.ts # Translation abstraction layer
│   ├── tts/TTSProvider.ts          # TTS abstraction layer
│   └── interview/InterviewService.ts # Mock interview evaluation engine
├── types/
│   └── index.ts                    # TypeScript type definitions
└── README.md
```

---

## ⚙️ 5. Getting Started & Installation

### Prerequisites:
- **Node.js**: v18.17+ or v20+ (Node v24 tested)
- **npm**: v9+ or v10+

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment
Copy the `.env.example` file to `.env`:
```bash
cp .env.example .env
```
*(Default configuration uses local SQLite `dev.db` with Demo Mode enabled—zero external API keys needed for testing).*

### Step 3: Initialize and Seed Database
```bash
npx prisma generate
npx prisma db push
node scripts/seed.mjs
```

### Step 4: Run Development Server
```bash
npm run dev
```
## 🌐 Live Demo

<p align="center">
  <a href="https://lingua-bridge-translate-m75u.vercel.app/" target="_blank">
    <img src="https://img.shields.io/badge/🚀%20Live%20Demo-Lingua%20Bridge-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo"/>
  </a>
</p>

---

## 🧪 6. Verification & Demo Testing Guide

1. **Live Translation Room (`/translator`)**:
   - Select Source language: **Kannada (ಕನ್ನಡ)**, Target: **English**.
   - Click the animated microphone button to speak or use the manual text box.
   - Watch the pipeline stages: `Listening` &rarr; `Transcribing` &rarr; `Translating` &rarr; `Speaking`.
   - Toggle **Auto-Play** or click **Replay Audio** to hear natural speech synthesis.
   - Click the swap button (`Kannada ⇄ English`) to reverse the pipeline direction.

2. **AI Interview Practice Mode (`/interview-practice`)**:
   - Choose Job Role: **Software Engineer**, Experience: **Senior**, Difficulty: **Challenging**.
   - The AI interviewer asks questions aloud in English.
   - Click microphone and answer naturally in Kannada.
   - Click **Finish Interview** to view the comprehensive **Language Feedback Scorecard** (Grammar, Vocabulary, Clarity, Speaking Pace, and sentence corrections).

3. **1-Click Demo Evaluation Sign-In (`/login`)**:
   - Click **"Demo User"** to enter the User Dashboard.
   - Click **"Demo Admin"** to access the Admin Provider Management panel with masked API key rotation.

4. **Session History & Privacy Purge (`/sessions` & `/settings`)**:
   - View transcripts, play speech audio, export as JSON, or click **"Purge All History"** to permanently delete all data.

---

## 🚢 7. Production Deployment

### Database (PostgreSQL):
To use PostgreSQL (Supabase, Neon, or AWS RDS):
1. In `prisma/schema.prisma`, update:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Set your production `DATABASE_URL="postgresql://user:password@host:5432/dbname"` in your deployment environment variables.
3. Run `npx prisma db push`.

### Deploying to Vercel:
1. Push this repository to GitHub/GitLab.
2. Import the project in [Vercel](https://vercel.com).
3. Set environment variables (`DATABASE_URL`, `AUTH_SECRET`, optional AI keys).
4. Deploy!

---

## 🔒 8. Security & Privacy Highlights

- **Server-Side API Keys**: No API keys (`OPENAI_API_KEY`, `GOOGLE_TRANSLATE_API_KEY`, `AZURE_SPEECH_KEY`, `AZURE_TRANSLATOR_KEY`) are ever exposed to client bundles.
- **Masked Credentials**: The Admin console displays keys as `sk-p••••••••49B2` and never returns raw values.
- **Ephemeral Audio**: Microphone audio streams are processed in memory and never persisted to disks unless explicit user opt-in is provided.
- **Safe Logging**: Structured request logs contain `requestId`, `userId`, `provider`, `service`, `latency`, `status`, `errorCode`, `timestamp` — API keys, tokens, passwords, credentials, audio and transcripts are redacted automatically.

---

## 🔌 9. API Provider Configuration (Real APIs)

LinguaBridge supports **one selectable provider per service** — Google Cloud, OpenAI, or Azure — for Speech-to-Text, Translation, and Text-to-Speech. Until credentials are configured the platform runs in clearly-labeled **Demo Mode** (visible banner). The developer never invents credentials; the user provides their own.

### 9.1 Local Development Setup

1. **Create a provider account** with one or more vendors:
   - Google Cloud (console.cloud.google.com) — enable *Cloud Translation API*, *Speech-to-Text API*, *Text-to-Speech API*, then create an **API key** under *APIs & Services → Credentials*.
   - OpenAI (platform.openai.com) — create an **API key** under *API keys*.
   - Azure (portal.azure.com) — create a *Speech* resource (`AZURE_SPEECH_KEY` + region) and a *Translator* resource (`AZURE_TRANSLATOR_KEY` + region).
2. Obtain credentials **only from the provider's official dashboard**.
3. Copy the example env file:
   ```bash
   cp .env.example .env.local   # (local dev) or .env
   ```
4. Add your credentials **locally** — never commit them:
   ```env
   SPEECH_PROVIDER=google
   TRANSLATION_PROVIDER=google
   TTS_PROVIDER=google
   GOOGLE_TRANSLATE_API_KEY=<your real key>
   # or OPENAI_API_KEY=... / AZURE_SPEECH_KEY=... + AZURE_SPEECH_REGION=...
   ```
5. Start the application: `npm run dev`
6. Open the provider health page: **`/admin/providers`** (sign in via *Demo Admin*)
7. Click **Test Connection** on each service. A green
   *"<Service> provider connected successfully."* means the real API was reached.
   A red *"<Service> provider is not configured"* or *"Unable to connect…"* means fix your `.env` and restart.

### 9.2 Health & Status Endpoints (real checks — never hard-coded)

| Endpoint | Verifies |
|---|---|
| `GET /api/health` | Aggregate: database + realtime + all configured providers |
| `GET /api/health/database` | Real `SELECT 1` roundtrip |
| `GET /api/health/speech` | Real probe against the configured STT provider |
| `GET /api/health/translation` | Real probe against the configured translation provider |
| `GET /api/health/tts` | Real probe against the configured TTS provider |
| `GET /api/health/realtime` | Real SSE channel roundtrip (publish + subscribe) |

`"status": "operational"` is returned **only** when the actual service check succeeds. Demo mode reports `"demo_mode"`; a configured-but-failing provider returns HTTP 503.

### 9.3 Key Safety Rules

- Secrets are read **server-side only** (API routes / `lib/config/providers.ts`). Never use `NEXT_PUBLIC_` for keys.
- The admin UI shows masked previews only (`sk-p••••••••49B2`).
- Every provider call follows the full pipeline: *authenticate → validate (Zod) → rate limit → daily quota → provider call → record usage → structured log*.
- Provider failures return `503 { code: "PROVIDER_UNAVAILABLE" }` and the UI shows *"Translation service is temporarily unavailable."* with **Retry** / **Change Provider** actions — fake translations are never returned silently.

### 9.4 Provider Selection

- Defaults come from `SPEECH_PROVIDER` / `TRANSLATION_PROVIDER` / `TTS_PROVIDER` in `.env`.
- Admins can override the selection at runtime in `/admin/providers` (stored in the `ProviderSetting` table — provider name only, never secrets). Reverting to "Follow .env" clears the override.
- Switching to a provider whose credentials are missing safely falls back to Demo Mode with `PROVIDER_NOT_CONFIGURED` reporting.

---

## 🚢 10. Production Deployment

- Add environment variables through your hosting provider's **secret / environment-variable settings** (Vercel → Project → Settings → Environment Variables).
- **Do NOT upload `.env.local`** and **do NOT commit credentials** — `.gitignore` already excludes `.env*` files.
- Use a production `DATABASE_URL` (PostgreSQL — update `prisma/schema.prisma` `provider = "postgresql"`, then `npx prisma db push`).
- After deployment, verify: Database, Authentication, Speech, Translation, TTS, Realtime — via `/api/health` and the `/admin/providers` **Test Connection** buttons.

### Final API Configuration Checklist

- [ ] Database connected
- [ ] Authentication connected
- [ ] Speech provider connected
- [ ] Translation provider connected
- [ ] TTS provider connected
- [ ] Realtime connection working
- [ ] API health checks working
- [ ] API keys server-side
- [ ] Rate limiting enabled
- [ ] Usage tracking enabled
- [ ] Error handling working
- [ ] Demo mode working
- [ ] No secrets in Git
- [ ] No secrets in frontend
- [ ] No fake production API responses
- [ ] Production environment documented

