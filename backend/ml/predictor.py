import os
import pickle
import logging

logger = logging.getLogger(__name__)

# Paths to model artifacts
_BASE_DIR = os.path.dirname(__file__)
_MODEL_PATH = os.path.join(_BASE_DIR, "models", "model.pkl")
_VECTORIZER_PATH = os.path.join(_BASE_DIR, "models", "vectorizer.pkl")

# Load model and vectorizer safely at module load time
_model = None
_vectorizer = None

try:
    if os.path.exists(_MODEL_PATH):
        with open(_MODEL_PATH, "rb") as f:
            _model = pickle.load(f)
        logger.info("ML model loaded successfully.")
    else:
        logger.warning(f"Model file not found at {_MODEL_PATH}. Predictions will be unavailable.")
except Exception as e:
    logger.error(f"Failed to load ML model: {e}")

try:
    if os.path.exists(_VECTORIZER_PATH):
        with open(_VECTORIZER_PATH, "rb") as f:
            _vectorizer = pickle.load(f)
        logger.info("Vectorizer loaded successfully.")
    else:
        logger.warning(f"Vectorizer file not found at {_VECTORIZER_PATH}. Predictions will be unavailable.")
except Exception as e:
    logger.error(f"Failed to load vectorizer: {e}")


def _assign_risk_level(confidence: float) -> str:
    if confidence >= 0.9:
        return "Critical"
    elif confidence >= 0.7:
        return "High"
    elif confidence >= 0.5:
        return "Medium"
    else:
        return "Low"


def predict_url(url: str) -> dict:
    """
    Predict attack type and risk level for a given URL.

    Returns a dict with keys: attack_type, confidence, risk_level.
    If the model or vectorizer is not loaded, returns a safe fallback response.
    """
    if _model is None or _vectorizer is None:
        logger.warning("Model or vectorizer not loaded. Returning fallback prediction.")
        return {
            "attack_type": "Unknown",
            "confidence": 0.0,
            "risk_level": "Low",
        }

    try:
        # Transform URL using vectorizer
        features = _vectorizer.transform([url])

        # Predict class label
        prediction = _model.predict(features)[0]

        # Get confidence from the highest class probability
        probabilities = _model.predict_proba(features)[0]
        confidence = float(max(probabilities))

        risk_level = _assign_risk_level(confidence)

        return {
            "attack_type": str(prediction),
            "confidence": round(confidence, 4),
            "risk_level": risk_level,
        }

    except Exception as e:
        logger.error(f"Prediction failed for URL '{url}': {e}")
        return {
            "attack_type": "Unknown",
            "confidence": 0.0,
            "risk_level": "Low",
        }
