"""
Protarona Guard API (FastAPI).

Right now /predict uses a simple keyword rule so the app team can start
building against a working endpoint. Once models/lr_v1.joblib exists,
the server loads it automatically and uses the real model instead.

Run from the repo root:
    uvicorn server.main:app --reload
Then open http://127.0.0.1:8000/docs to try it.
"""

from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel, Field

from src.clean import clean
from src.labels import LABELS

MODEL_PATH = Path("models/lr_v1.joblib")
SCAM_THRESHOLD = 0.5  # tuned later on the validation set

app = FastAPI(
    title="Protarona Guard API",
    description="Classifies Bangla SMS as Normal, Promotional or Scam.",
    version="0.1.0",
)

# ---------------------------------------------------------------- model ----

pipe = None
MODEL_NAME = "dummy_v0"
if MODEL_PATH.exists():
    import joblib

    pipe = joblib.load(MODEL_PATH)  # loaded once, at start-up
    MODEL_NAME = MODEL_PATH.stem

# Placeholder rules, used only until the trained model is ready.
SCAM_WORDS = ["pin", "<url>", "জিতেছেন", "বন্ধ হবে", "অভিনন্দন", "পুরস্কার"]
PROMO_WORDS = ["অফার", "জিবি", "মিনিট", "ছাড়", "offer"]


def dummy_predict(text: str):
    t = text.lower()
    scam = sum(w in t for w in SCAM_WORDS)
    promo = sum(w in t for w in PROMO_WORDS)
    if scam:
        probs = {"Normal": 0.1, "Promotional": 0.1, "Scam": 0.8}
        top = [w for w in SCAM_WORDS if w in t]
    elif promo:
        probs = {"Normal": 0.2, "Promotional": 0.7, "Scam": 0.1}
        top = [w for w in PROMO_WORDS if w in t]
    else:
        probs = {"Normal": 0.8, "Promotional": 0.1, "Scam": 0.1}
        top = []
    return probs, top[:3]


def model_predict(text: str):
    P = pipe.predict_proba([text])[0]
    probs = dict(zip(pipe.classes_, P.round(3).tolist()))
    # TODO: top words from weight x TF-IDF value (see project guide, Part 7.3)
    return probs, []


# ---------------------------------------------------------------- API ------


class Message(BaseModel):
    text: str = Field(..., examples=["আপনার বিকাশ একাউন্ট বন্ধ হবে, এখনই PIN দিন"])


class Prediction(BaseModel):
    label: str
    probs: dict[str, float]
    top_words: list[str]
    model: str


class Report(BaseModel):
    text: str
    model_label: str
    user_label: str
    model: str


# In-memory list for now; replaced by a PostgreSQL table later.
REPORTS: list[dict] = []


@app.get("/health")
def health():
    return {"status": "ok", "model": MODEL_NAME}


@app.post("/predict", response_model=Prediction)
def predict(m: Message):
    t = clean(m.text)
    probs, top = model_predict(t) if pipe else dummy_predict(t)
    if probs.get("Scam", 0) >= SCAM_THRESHOLD:
        label = "Scam"
    else:
        label = max(probs, key=probs.get)
    return Prediction(label=label, probs=probs, top_words=top, model=MODEL_NAME)


@app.post("/report", status_code=201)
def report(r: Report):
    if r.user_label not in LABELS:
        return {"error": f"user_label must be one of {LABELS}"}
    entry = r.model_dump() | {
        "id": len(REPORTS) + 1,
        "status": "pending_review",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    REPORTS.append(entry)
    return {"id": entry["id"], "status": entry["status"]}
