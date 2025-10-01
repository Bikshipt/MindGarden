from fastapi import FastAPI, WebSocket, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncio
import uuid
import random
from typing import Dict, Any, List

app = FastAPI(title="MindGarden Vision Processing Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


EXERCISES = [
    {"id": "squat", "name": "Squats"},
    {"id": "arm_raise", "name": "Arm Raises"},
    {"id": "heel_toe", "name": "Heel-Toe Walk"},
]


class RoutineRequest(BaseModel):
    name: str
    exercises: List[str]


@app.websocket("/ws/stream")
async def process_video_stream(ws: WebSocket):
    await ws.accept()
    try:
        for i in range(30):
            await asyncio.sleep(0.1)
            payload = {
                "frame": i,
                "landmarks": [{"x": random.random(), "y": random.random()} for _ in range(10)],
                "metrics": {
                    "rom_knee": 110 + random.random() * 10,
                    "smoothness": 0.8 + random.random() * 0.2,
                    "tremor": random.random() > 0.95,
                },
                "feedback": random.choice(["Good form", "Keep your back straight", "Increase depth"]),
            }
            await ws.send_json(payload)
        await ws.close()
    except Exception:
        await ws.close()


@app.post("/analyze-recording")
async def analyze_recording(video: UploadFile = File(...)):
    session_id = str(uuid.uuid4())
    return {
        "session_id": session_id,
        "accuracy": 0.85 + random.random() * 0.1,
        "repetitions": int(8 + random.random() * 5),
        "rangeOfMotion": {"knee": 112 + random.random() * 8},
        "tremorDetected": random.random() > 0.9,
    }


@app.get("/exercise-library")
async def exercise_library():
    return EXERCISES


@app.post("/create-routine")
async def create_routine(req: RoutineRequest):
    return {"id": str(uuid.uuid4()), "name": req.name, "exercises": req.exercises}


@app.get("/health")
async def health():
    return {"ok": True}


