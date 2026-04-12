"""
Smart Emotion-Based Learning Platform
ML Microservice - FastAPI + OpenCV + TensorFlow/Keras
Emotion Detection from Webcam Images
"""

import base64
import io
import logging
from typing import Dict, Optional

import cv2
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from model.emotion_model import EmotionModel
from utils.image_utils import decode_base64_image, preprocess_face

# ─── Logging ─────────────────────────────────────────────────────────────────
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

# ─── App Setup ────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Emotion Detection ML Service",
    description="Detects student emotions from webcam images using CNN",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Load Model at Startup ────────────────────────────────────────────────────
emotion_model: Optional[EmotionModel] = None


@app.on_event("startup")
async def load_model():
    global emotion_model
    logger.info("Loading emotion detection model...")
    emotion_model = EmotionModel()
    await emotion_model.load()
    logger.info("✅ Emotion model loaded successfully")


# ─── Schemas ──────────────────────────────────────────────────────────────────

class PredictRequest(BaseModel):
    image: str  # base64 encoded image


class EmotionProbabilities(BaseModel):
    happy: float = 0.0
    sad: float = 0.0
    bored: float = 0.0
    confused: float = 0.0
    focused: float = 0.0
    angry: float = 0.0
    surprised: float = 0.0
    neutral: float = 0.0


class PredictResponse(BaseModel):
    emotion: str
    confidence: float
    probabilities: EmotionProbabilities
    face_detected: bool
    processing_time_ms: float


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "model_loaded": emotion_model is not None and emotion_model.is_loaded,
    }


@app.post("/predict", response_model=PredictResponse)
async def predict_emotion(request: PredictRequest):
    """
    Accepts a base64-encoded image, detects face, and returns emotion prediction.
    """
    import time
    start = time.time()

    if emotion_model is None or not emotion_model.is_loaded:
        raise HTTPException(status_code=503, detail="Model not loaded yet")

    # ── Decode Image ─────────────────────────────────────────────────────────
    try:
        img = decode_base64_image(request.image)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image data: {str(e)}")

    # ── Face Detection ───────────────────────────────────────────────────────
    face_roi = preprocess_face(img)

    if face_roi is None:
        logger.warning("No face detected in image — returning neutral")
        elapsed = (time.time() - start) * 1000
        return PredictResponse(
            emotion="neutral",
            confidence=0.5,
            probabilities=EmotionProbabilities(neutral=0.5),
            face_detected=False,
            processing_time_ms=round(elapsed, 2),
        )

    # ── Emotion Prediction ───────────────────────────────────────────────────
    emotion, confidence, probabilities = emotion_model.predict(face_roi)
    elapsed = (time.time() - start) * 1000

    logger.info(f"Predicted: {emotion} ({confidence:.2%}) in {elapsed:.1f}ms")

    return PredictResponse(
        emotion=emotion,
        confidence=round(confidence, 4),
        probabilities=EmotionProbabilities(**probabilities),
        face_detected=True,
        processing_time_ms=round(elapsed, 2),
    )


@app.get("/emotions")
async def list_emotions():
    """List all detectable emotions."""
    return {
        "emotions": ["happy", "sad", "bored", "confused", "focused", "angry", "surprised", "neutral"],
        "descriptions": {
            "happy": "Student is enjoying the content",
            "sad": "Student seems discouraged",
            "bored": "Student is disengaged — needs interactive content",
            "confused": "Student needs simpler explanation",
            "focused": "Student is highly engaged — can increase difficulty",
            "angry": "Student is frustrated — suggest a break",
            "surprised": "Student encountered something unexpected",
            "neutral": "No strong emotion detected",
        },
    }
