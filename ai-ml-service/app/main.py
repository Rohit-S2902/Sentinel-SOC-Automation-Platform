
from pathlib import Path

import joblib

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field


# ==========================================
# 1. MODEL CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "models" / "incident_classifier.joblib"

if not MODEL_PATH.exists():
    raise RuntimeError(
        f"Trained model not found: {MODEL_PATH}. "
        "Run python train_model.py first."
    )

model = joblib.load(MODEL_PATH)


# ==========================================
# 2. FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="Sentinel SOC AI/ML Service",
    description="AI-powered cybersecurity incident classification API",
    version="1.0.0"
)


# ==========================================
# 3. REQUEST MODEL
# ==========================================

class IncidentRequest(BaseModel):

    text: str = Field(
        min_length=5,
        max_length=2000,
        description="Incident title and description"
    )


# ==========================================
# 4. HEALTH CHECK
# ==========================================

@app.get("/health")
def health_check():

    return {
        "status": "UP",
        "service": "Sentinel SOC AI/ML",
        "model_loaded": True
    }


# ==========================================
# 5. INCIDENT CLASSIFICATION
# ==========================================

@app.post("/predict")
def predict_incident(request: IncidentRequest):

    try:

        incident_text = request.text.strip()

        if not incident_text:
            raise HTTPException(
                status_code=400,
                detail="Incident text cannot be empty."
            )

        prediction = model.predict([incident_text])[0]

        probabilities = model.predict_proba([incident_text])[0]

        class_scores = sorted(
            zip(model.classes_, probabilities),
            key=lambda item: item[1],
            reverse=True
        )

        model_score = float(max(probabilities))

        # Initial review threshold, not a calibrated probability.
        review_required = model_score < 0.60

        return {
            "predicted_category": str(prediction),
            "model_score_percent": round(model_score * 100, 2),
            "review_required": review_required,
            "top_predictions": [
                {
                    "category": str(category),
                    "model_score_percent": round(
                        float(score) * 100, 2
                    )
                }
                for category, score in class_scores[:3]
            ],
            "message": (
                "Human review recommended."
                if review_required
                else "Prediction generated. Verify before taking action."
            )
        }

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail="Incident classification failed."
        ) from error
