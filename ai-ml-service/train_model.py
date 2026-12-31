
from pathlib import Path

import joblib
import pandas as pd

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.pipeline import Pipeline


# ==========================================
# 1. FILE PATHS
# ==========================================

BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = BASE_DIR / "dataset" / "incidents.csv"
MODEL_DIR = BASE_DIR / "models"
MODEL_PATH = MODEL_DIR / "incident_classifier.joblib"


# ==========================================
# 2. LOAD DATASET
# ==========================================

print("Loading cybersecurity incident dataset...")

df = pd.read_csv(DATASET_PATH)

df = df.dropna(subset=["text", "category"])

X = df["text"].astype(str)
y = df["category"].astype(str)

print("Total incidents:", len(df))
print("Categories:", sorted(y.unique()))


# ==========================================
# 3. BUILD ML PIPELINE
# ==========================================

model = Pipeline([
    (
        "tfidf",
        TfidfVectorizer(
            lowercase=True,
            ngram_range=(1, 2),
            sublinear_tf=True
        )
    ),
    (
        "classifier",
        LogisticRegression(
            max_iter=1000,
            class_weight="balanced",
            random_state=42
        )
    )
])


# ==========================================
# 4. EVALUATE USING 3-FOLD CROSS-VALIDATION
# ==========================================

print("\nEvaluating model using 3-fold cross-validation...")

cv = StratifiedKFold(
    n_splits=3,
    shuffle=True,
    random_state=42
)

predictions = cross_val_predict(
    model,
    X,
    y,
    cv=cv
)

accuracy = accuracy_score(y, predictions)

print("\nCross-validation accuracy:",
      round(accuracy * 100, 2), "%")

print("\nClassification report:")
print(classification_report(
    y,
    predictions,
    zero_division=0
))


# ==========================================
# 5. TRAIN FINAL MODEL ON ALL DATA
# ==========================================

print("\nTraining final incident classification model...")

model.fit(X, y)


# ==========================================
# 6. SAVE TRAINED MODEL
# ==========================================

MODEL_DIR.mkdir(parents=True, exist_ok=True)

joblib.dump(model, MODEL_PATH)

print("\nModel successfully saved!")
print("Model location:", MODEL_PATH)


# ==========================================
# 7. TEST SAMPLE PREDICTIONS
# ==========================================

test_incidents = [
    "Multiple failed login attempts detected",
    "Ransomware detected on employee computer",
    "Suspicious email containing malicious link",
    "Port scanning detected on internal network",
    "Unauthorized access to administrator account"
]

print("\nSample predictions:")

for incident in test_incidents:

    prediction = model.predict([incident])[0]

    probabilities = model.predict_proba([incident])[0]

    confidence = max(probabilities) * 100

    print("\nIncident:", incident)
    print("Predicted category:", prediction)
    print("Model confidence:", round(confidence, 2), "%")
