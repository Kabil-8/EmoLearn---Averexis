"""
Image Processing Utilities
Face detection and preprocessing for emotion analysis
"""

import base64
import logging
from typing import Optional

import cv2
import numpy as np

logger = logging.getLogger(__name__)

# OpenCV Haar Cascade for fast face detection
_face_cascade = None


def _get_face_cascade():
    global _face_cascade
    if _face_cascade is None:
        cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        _face_cascade = cv2.CascadeClassifier(cascade_path)
        if _face_cascade.empty():
            raise RuntimeError(f"Failed to load Haar cascade from {cascade_path}")
    return _face_cascade


def decode_base64_image(b64_string: str) -> np.ndarray:
    """
    Decode a base64 image string to a numpy array (BGR).
    Handles both raw base64 and data URI format.
    """
    # Strip data URI prefix if present (e.g., "data:image/jpeg;base64,...")
    if "," in b64_string:
        b64_string = b64_string.split(",", 1)[1]

    # Decode
    img_bytes = base64.b64decode(b64_string)
    img_array = np.frombuffer(img_bytes, dtype=np.uint8)
    img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)

    if img is None:
        raise ValueError("Failed to decode image — invalid or corrupted data")

    return img


def preprocess_face(img: np.ndarray, target_size: tuple = (48, 48)) -> Optional[np.ndarray]:
    """
    Detect the largest face in the image and return the cropped, preprocessed ROI.
    Returns None if no face is detected.
    """
    cascade = _get_face_cascade()
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Detect faces
    faces = cascade.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(30, 30),
        flags=cv2.CASCADE_SCALE_IMAGE,
    )

    if len(faces) == 0:
        logger.debug("No faces detected")
        return None

    # Use the largest face
    x, y, w, h = max(faces, key=lambda f: f[2] * f[3])

    # Add padding around face (15%)
    pad = int(0.15 * w)
    x1 = max(0, x - pad)
    y1 = max(0, y - pad)
    x2 = min(img.shape[1], x + w + pad)
    y2 = min(img.shape[0], y + h + pad)

    face_roi = img[y1:y2, x1:x2]

    # Resize to target size
    face_roi = cv2.resize(face_roi, target_size, interpolation=cv2.INTER_AREA)

    logger.debug(f"Face detected at ({x},{y}) size {w}x{h}")
    return face_roi


def enhance_image(img: np.ndarray) -> np.ndarray:
    """Apply CLAHE enhancement to improve detection in low-light conditions."""
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    l_enhanced = clahe.apply(l)
    enhanced = cv2.merge([l_enhanced, a, b])
    return cv2.cvtColor(enhanced, cv2.COLOR_LAB2BGR)
