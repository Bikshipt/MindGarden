from fastapi import FastAPI, UploadFile, File, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncio
import uuid
import random
from typing import Dict, Any

app = FastAPI(title="MindGarden Voice Analysis Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TrainRequest(BaseModel):
    dataset_url: str


# In-memory stores for prototype
FEATURES: Dict[str, Dict[str, Any]] = {}
METRICS: Dict[str, Any] = {"accuracy": 0.91, "auc": 0.88, "updatedAt": None}


def mock_extract_features() -> Dict[str, Any]:
    # Simulated biomarker extraction
    return {
        "mfcc_mean": [random.uniform(-100, 100) for _ in range(13)],
        "pitch": round(random.uniform(120.0, 260.0), 2),
        "jitter": round(random.uniform(0.001, 0.02), 4),
        "shimmer": round(random.uniform(0.01, 0.3), 3),
        "hnr": round(random.uniform(10.0, 30.0), 2),
        "emotionalTone": random.choice(["neutral", "happy", "sad", "stressed"]),
    }


def mock_infer(features: Dict[str, Any]) -> Dict[str, float]:
    # Simulated CNN-LSTM inference output
    return {
        "parkinsons_risk": round(random.uniform(0, 1), 3),
        "tremor_severity": round(random.uniform(0, 1), 3),
        "cognitive_load": round(random.uniform(0, 1), 3),
        "emotional_state": round(random.uniform(0, 1), 3),
    }


@app.post("/analyze")
async def analyze_voice(background_tasks: BackgroundTasks, audio: UploadFile = File(...)):
    # For prototype, we do mock processing without heavy ML
    sample_id = str(uuid.uuid4())
    features = mock_extract_features()
    predictions = mock_infer(features)
    FEATURES[sample_id] = {"features": features, "predictions": predictions}

    async def simulate_store_and_notify():
        await asyncio.sleep(0.05)
        # Here we could store to TimescaleDB and publish WS event
        return

    background_tasks.add_task(simulate_store_and_notify)
    return {"sample_id": sample_id, "features": features, "predictions": predictions}


@app.get("/features/{sample_id}")
async def get_features(sample_id: str):
    if sample_id not in FEATURES:
        return {"error": "not_found"}
    return FEATURES[sample_id]


@app.post("/train")
async def train(req: TrainRequest):
    # Simulate training
    await asyncio.sleep(0.1)
    METRICS["accuracy"] = round(random.uniform(0.85, 0.94), 3)
    METRICS["auc"] = round(random.uniform(0.86, 0.93), 3)
    return {"status": "queued", "dataset_url": req.dataset_url}


@app.get("/metrics")
async def metrics():
    return METRICS


@app.get("/health")
async def health():
    return {"ok": True}


