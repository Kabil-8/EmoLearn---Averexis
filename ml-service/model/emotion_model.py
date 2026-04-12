"""
Emotion Detection Model
Uses FER-2013 trained CNN via DeepFace or a custom Keras model.
Falls back to rule-based mock if TensorFlow is unavailable.
"""

import logging
import os
import random
from typing import Dict, Optional, Tuple

import numpy as np

logger = logging.getLogger(__name__)

# Map FER-2013 labels → our platform labels
FER_TO_PLATFORM = {
    "angry": "angry",
    "disgust": "bored",
    "fear": "confused",
    "happy": "happy",
    "neutral": "neutral",
    "sad": "sad",
    "surprise": "surprised",
}

PLATFORM_EMOTIONS = ["happy", "sad", "bored", "confused", "focused", "angry", "surprised", "neutral"]


class EmotionModel:
    """
    Wraps emotion detection. Tries to load DeepFace/FER model;
    falls back to a deterministic mock for development without GPU.
    """

    def __init__(self):
        self.is_loaded = False
        self._backend = None  # "deepface" | "keras" | "mock"
        self._model = None

    async def load(self):
        """Try loading real model, fall back to mock."""
        # Try DeepFace first (easiest FER-2013 integration)
        try:
            from deepface import DeepFace
            # Warm up the model
            dummy = np.zeros((48, 48, 3), dtype=np.uint8)
            DeepFace.analyze(dummy, actions=["emotion"], enforce_detection=False, silent=True)
            self._backend = "deepface"
            logger.info("✅ DeepFace backend loaded")
        except Exception as e:
            logger.warning(f"DeepFace not available ({e}). Trying Keras...")

            # Try custom Keras model
            try:
                self._model = self._load_keras_model()
                self._backend = "keras"
                logger.info("✅ Keras CNN backend loaded")
            except Exception as ke:
                logger.warning(f"Keras model not available ({ke}). Using mock backend.")
                self._backend = "mock"

        self.is_loaded = True

    def _load_keras_model(self):
        """Load a Keras .h5 model from the model/ directory."""
        import tensorflow as tf
        model_path = os.path.join(os.path.dirname(__file__), "emotion_cnn.h5")
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model file not found: {model_path}")
        model = tf.keras.models.load_model(model_path)
        logger.info(f"Loaded Keras model from {model_path}")
        return model

    def predict(self, face_img: np.ndarray) -> Tuple[str, float, Dict[str, float]]:
        """
        Predict emotion from a preprocessed face ROI.
        Returns: (emotion_label, confidence, {emotion: probability})
        """
        if self._backend == "deepface":
            return self._predict_deepface(face_img)
        elif self._backend == "keras":
            return self._predict_keras(face_img)
        else:
            return self._predict_mock(face_img)

    def _predict_deepface(self, face_img: np.ndarray) -> Tuple[str, float, Dict[str, float]]:
        """Predict using DeepFace."""
        from deepface import DeepFace
        result = DeepFace.analyze(
            face_img,
            actions=["emotion"],
            enforce_detection=False,
            silent=True,
        )
        if isinstance(result, list):
            result = result[0]

        raw_emotions = result["emotion"]  # dict of emotion → percentage
        # Normalize to probabilities
        total = sum(raw_emotions.values())
        normalized = {k: v / total for k, v in raw_emotions.items()}

        # Map to platform emotions
        platform_probs = self._map_to_platform(normalized)

        # Dominant platform emotion
        dominant = max(platform_probs, key=platform_probs.get)
        confidence = platform_probs[dominant]

        return dominant, confidence, platform_probs

    def _predict_keras(self, face_img: np.ndarray) -> Tuple[str, float, Dict[str, float]]:
        """Predict using custom Keras CNN."""
        import tensorflow as tf

        # Preprocess: resize to 48x48 grayscale, normalize
        gray = cv2.cvtColor(face_img, cv2.COLOR_BGR2GRAY) if len(face_img.shape) == 3 else face_img
        resized = cv2.resize(gray, (48, 48))
        normalized = resized / 255.0
        tensor = normalized.reshape(1, 48, 48, 1)

        # FER-2013 class order
        fer_labels = ["angry", "disgust", "fear", "happy", "neutral", "sad", "surprise"]
        preds = self._model.predict(tensor, verbose=0)[0]
        raw_probs = {fer_labels[i]: float(preds[i]) for i in range(len(fer_labels))}
        platform_probs = self._map_to_platform(raw_probs)

        dominant = max(platform_probs, key=platform_probs.get)
        return dominant, platform_probs[dominant], platform_probs

    def _predict_mock(self, face_img: np.ndarray) -> Tuple[str, float, Dict[str, float]]:
        """
        Mock predictor for development/testing without GPU.
        Uses pixel intensity heuristics to produce somewhat realistic outputs.
        """
        # Use image brightness as a simple proxy
        if len(face_img.shape) == 3:
            gray = np.mean(face_img)
        else:
            gray = np.mean(face_img)

        # Seeded randomness based on image content for consistency
        seed = int(np.sum(face_img[:10, :10]) % 1000)
        rng = random.Random(seed)

        # Weighted random emotion selection
        emotions_weights = {
            "focused": 0.30,
            "happy": 0.25,
            "neutral": 0.20,
            "confused": 0.10,
            "bored": 0.08,
            "sad": 0.04,
            "angry": 0.02,
            "surprised": 0.01,
        }

        emotions = list(emotions_weights.keys())
        weights = list(emotions_weights.values())
        dominant = rng.choices(emotions, weights=weights)[0]

        # Generate probability distribution
        raw = {e: rng.uniform(0.01, 0.15) for e in emotions}
        raw[dominant] += rng.uniform(0.4, 0.7)
        total = sum(raw.values())
        probs = {e: round(v / total, 4) for e, v in raw.items()}

        confidence = probs[dominant]
        logger.debug(f"Mock prediction: {dominant} ({confidence:.2%})")
        return dominant, confidence, probs

    def _map_to_platform(self, fer_probs: Dict[str, float]) -> Dict[str, float]:
        """Map FER-2013 emotion probabilities to platform emotion space."""
        platform = {e: 0.0 for e in PLATFORM_EMOTIONS}

        for fer_label, prob in fer_probs.items():
            mapped = FER_TO_PLATFORM.get(fer_label.lower())
            if mapped and mapped in platform:
                platform[mapped] += prob

        # "focused" is inferred from high neutral + not bored
        # (FER-2013 doesn't have a "focused" label)
        if platform["neutral"] > 0.3 and platform["bored"] < 0.2:
            focused_score = platform["neutral"] * 0.6
            platform["focused"] = round(focused_score, 4)
            platform["neutral"] = round(platform["neutral"] * 0.4, 4)

        # Renormalize
        total = sum(platform.values())
        if total > 0:
            platform = {k: round(v / total, 4) for k, v in platform.items()}

        return platform
