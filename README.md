# MindGarden – Digital Therapeutics Platform for Neurological Care

A unified platform for AI-powered voice biomarkers, computer-vision physiotherapy, QR-based medication adherence, cognitive training, and gamified progress – built for patients and clinicians.

## 🚀 Features

### Core Modules
- **VocalCheck**: AI voice biomarker analysis for neurological changes (pitch, jitter, shimmer, HNR, emotion)
- **MotionQuest**: Pose tracking physiotherapy with accuracy/ROM metrics and real-time feedback
- **PharmaTrust**: QR-based medication verification and adherence logging
- **Cognitive Canvas**: Brain training games and cognitive assessment scaffolding
- **Garden Gamification**: Visual garden growth tied to daily tasks, streaks, and achievements
- **Clinician Dashboard**: Real-time monitoring, alerts, and patient timelines

### Technical Features
- **Monorepo**: Turbo workspaces for apps, services, and shared packages
- **Modern UI/UX**: Next.js 14, Tailwind CSS, Lucide icons, Recharts
- **Mobile**: Expo + React Native with navigation and module screens
- **Realtime**: Socket.io for patient updates and live alerts
- **API**: Express + Prisma + Zod + JWT auth + file uploads + rate limiting
- **ML Services**: FastAPI microservices for voice and vision processing
- **Scalable Infra**: Docker and Kubernetes manifests for deployment

## 🛠️ Technology Stack

- **Frontend (Web)**: Next.js 14, React 18, TypeScript, Tailwind CSS, Lucide, Recharts
- **Frontend (Mobile)**: Expo (React Native), expo-av, expo-image-picker, expo-camera
- **Backend API**: Node.js (Express), Prisma, Socket.io, Multer, Zod, Argon2
- **AI Services**: Python FastAPI (uvicorn)
- **Database**: PostgreSQL (Prisma), TimescaleDB-ready for time-series
- **Cache/Queue**: Redis (ioredis)
- **Tooling**: Turbo, ESLint, Prettier, TypeScript

## 📦 Installation

1. Clone the repository
```bash
git clone <repository-url>
cd mindgarden
```

2. Install dependencies
```bash
npm install
```

3. Environment variables
Create `.env.local` at the repo root (and/or `apps/api/.env`) based on these keys:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/mindgarden
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret
REFRESH_TOKEN_SECRET=your-refresh-secret
VOICE_ANALYSIS_SERVICE_URL=http://localhost:8001
VISION_PROCESSING_SERVICE_URL=http://localhost:8002
```
Optional providers:
```env
OPENAI_API_KEY=...
SENTRY_DSN=...
DATADOG_API_KEY=...
S3_BUCKET_NAME=...
CDN_URL=...
```

4. Generate Prisma client
```bash
npm run prisma:generate -w apps/api
```

5. Start development services (separate terminals recommended)
- API (Node):
```bash
npm run dev -w apps/api
```
- Web (Next.js):
```bash
npm run dev -w apps/web
# http://localhost:5173
```
- Mobile (Expo):
```bash
npm run dev -w apps/mobile
```
- Voice (FastAPI):
```bash
cd services/voice-analysis
python -m venv .venv && .venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
# http://localhost:8001/docs
```
- Vision (FastAPI):
```bash
cd services/vision-processing
python -m venv .venv && .venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8002
# http://localhost:8002/docs
```

## 🏗️ Project Structure

```
mindgarden/
├── apps/
│   ├── api/                  # Node.js Express API (auth, uploads, websockets)
│   ├── web/                  # Next.js clinician dashboard
│   └── mobile/               # Expo React Native patient app
├── packages/
│   ├── ui/                   # Shared UI primitives (web)
│   ├── types/                # Shared TypeScript types
│   ├── gamification/         # Gamification engine
│   ├── realtime/             # WebSocket manager abstraction
│   └── ai-models/            # Model bindings placeholder
├── services/
│   ├── voice-analysis/       # FastAPI voice biomarker service
│   └── vision-processing/    # FastAPI pose/vision service
└── infrastructure/
    ├── docker/               # Dockerfiles
    └── kubernetes/           # K8s manifests
```

## 🎨 Design System (Web)

- **Color**: Tailwind utility system with semantic tokens for backgrounds, borders, and states
- **Typography**: System fonts; can swap to Inter via Next Fonts
- **Components**: Cards, buttons, charts, status badges, responsive grids
- **Icons**: Lucide React
- **Charts**: Recharts (line/area/bar)

## 🔧 Configuration

### Tailwind CSS (Web)
- Config in `apps/web/tailwind.config.js`
- Styles in `apps/web/app/globals.css`

### Environment Variables
- Local dev via `.env.local`
- Docker/Kubernetes via env injection or secrets
- Production via cloud secret manager (AWS/GCP/Azure)

## 📱 Features in Detail

### 1) VocalCheck
- Mobile: record audio with `expo-av` and upload via `POST /api/voice/analyze`
- API: saves `VoiceSample`, emits `patientUpdate` over WebSocket
- Voice service (optional): `/analyze` for feature extraction & predictions (mocked now)

### 2) MotionQuest
- Mobile: upload recorded video via `POST /api/motion/analyze`
- API: saves `MotionSession`, emits realtime update
- Vision service (optional): `/analyze-recording` for metrics; `/ws/stream` for realtime

### 3) PharmaTrust
- Mobile: trigger `POST /api/medication/verify` (mock verify)
- Extend to adherence logs and reminders

### 4) Garden Gamification
- Package: `packages/gamification/GamificationEngine.ts`
- Computes points from activities and updates garden state (water/sun/nutrients)
- Integrate post-analysis in API to persist `GardenState` and streaks

### 5) Clinician Dashboard (Web)
- Landing page with CTA → Dashboard
- Dashboard shows:
  - Stats cards (patients, sessions, alerts, engagement)
  - Weekly activity chart (Recharts)
  - Patient status list with risk badges
  - Realtime alerts panel via `socket.io-client`
- Patient timeline page fetches unified voice/motion/meds data

## 🔌 API Overview

- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/demo`
- Patients: `GET /api/patients`, `GET /api/patients/:id/timeline`
- Voice: `POST /api/voice/analyze` (multipart)
- Motion: `POST /api/motion/analyze` (multipart)
- Medication: `POST /api/medication/verify`
- Analytics: `GET /api/analytics/dashboard`
- Health: `GET /health`
- WebSocket: `subscribePatient` → room `patient:{id}`; emits `patientUpdate`

To use FastAPI services in production, forward uploads from the API to the service URLs in `.env` and persist the returned metrics.

## 🐳 Deployment

### Docker (API example)
`infrastructure/docker/Dockerfile.api` builds the API. Adjust for multi-stage pnpm/npm as needed.

### Kubernetes (API example)
`infrastructure/kubernetes/deployment.yaml` includes a simple Deployment + Service. Configure secrets, resources, ingress, and autoscaling for production.

## 🔮 Future Enhancements

- Replace stubs with real ML pipelines (librosa + TensorFlow/ONNX; MediaPipe Pose)
- Garden 3D visualization for mobile (React Three Fiber native)
- Telemedicine features (video calls, shared timelines)
- Role-based access control and audit trails (HIPAA-ready)
- S3 uploads with signed URLs; CDN delivery
- End-to-end tests with Playwright flows

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m "Add amazing feature"`
4. Push: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License – see the [LICENSE](LICENSE) file.


**MindGarden** – Growing better neurological health through data, care, and play. 🌱
"# MindGarden" 
