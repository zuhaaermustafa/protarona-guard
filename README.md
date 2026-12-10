<div align="center">

# Protarona Guard (প্রতারণা গার্ড)

**An Android app that spots Bangla scam SMS before you fall for them.**

SWE 4506 · Design Project-I · Group 17

**[Live demo → zuhaaermustafa.github.io/protarona-guard](https://zuhaaermustafa.github.io/protarona-guard/)**

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-backend-009688?logo=fastapi&logoColor=white)
![Flutter](https://img.shields.io/badge/Flutter-app-02569B?logo=flutter&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-ML-F7931E?logo=scikitlearn&logoColor=white)
![Status](https://img.shields.io/badge/status-in%20progress-yellow)

</div>

---

## What is this?

Almost everyone in Bangladesh has received an SMS saying their bKash account will be blocked, or that they've won a prize and need to call a number. Most of us can tell these are fake. Many parents and older relatives can't. Phone spam filters are built mostly for English, so Bangla scams slip through.

**Protarona Guard** reads every new SMS and puts it into one of three groups:

| Group | What it means | Example |
|---|---|---|
| 🟦 **Normal** | Messages from people, OTPs, real bank and bKash alerts | আম্মু, আমি ক্লাস শেষে বাসায় আসছি |
| 🟩 **Promotional** | Real offers from GP, Robi, shops. Annoying but harmless | মাত্র ৪৯ টাকায় ৫ জিবি ইন্টারনেট, মেয়াদ ৭ দিন |
| 🟧 **Scam** | Tries to trick you into sending money, sharing a PIN or clicking a link | আপনার বিকাশ একাউন্ট বন্ধ হবে, এখনই PIN দিন |

If a message is a scam, the app shows a warning and **highlights the words that made it look suspicious**, so the user understands why.

We train our own models. No ChatGPT or Gemini API calls.

---

## How it works

We build the model once (offline), and the app then uses it every time an SMS arrives (online).

```mermaid
flowchart LR
    subgraph OFFLINE["Offline: build the model (Colab / laptop)"]
        A[Download<br/>BTTC + BanglaBarta] --> B[Clean<br/>normalise, mask, dedupe]
        B --> C[Split<br/>70 / 15 / 15]
        C --> D[Text to numbers<br/>TF-IDF]
        D --> E[Train 3 models<br/>LR, LR-NumPy, BanglaBERT]
        E --> F[Evaluate<br/>confusion matrix, F1]
        F --> G[(Save best model)]
    end

    subgraph ONLINE["Online: every new SMS"]
        H[Flutter app<br/>reads SMS] -->|text| I[FastAPI server<br/>clean → model]
        I -->|label + suspicious words| H
        H -->|Report wrong result| J[(PostgreSQL<br/>user reports)]
    end

    G -.loaded at start-up.-> I
    J -.new training data.-> B
```

### One SMS, step by step

```mermaid
sequenceDiagram
    participant P as Phone (Flutter)
    participant S as FastAPI server
    participant D as PostgreSQL
    P->>P: New SMS arrives, mask numbers and links
    P->>S: POST /predict {text}
    S->>S: clean(text) → model → top words
    S-->>P: {label, probs, top_words}
    P->>P: Scam → red warning · Promo → tag · Normal → nothing
    P->>S: POST /report (if the user says it's wrong)
    S->>D: save report
    S-->>P: 201 Created
```

---

## The data

We don't collect training data from scratch. Two labelled Bangla SMS datasets already exist:

| Dataset | Size | Original labels | How we use it |
|---|---|---|---|
| [BTTC: Bangla Tri-class Text Corpus](https://data.mendeley.com/datasets/5wrm959d6f) | 10,283 | HAM · PROMO · SPAM | Main training data |
| [BanglaBarta](https://data.mendeley.com/datasets/jfkfbw3gzh) | 2,772 | Normal · Promotional · Smishing | Training + cross-dataset test |
| Our own phones | 50–100 | labelled by us | **Real-world test only**, never used for training |

All original labels are mapped to our three groups (see [`src/labels.py`](src/labels.py)). BTTC's SPAM class also contains gambling and betting promotions. We count those as **Scam**.

Download instructions are in [`data/README.md`](data/README.md).

### Cleaning, in one example

```
BEFORE  অভিনন্দন! আপনি ৫০,০০০ টাকা জিতেছেন। কল করুন 01712XXXXX অথবা ভিজিট করুন https://bit.ly/abc12
AFTER   অভিনন্দন আপনি <AMOUNT> টাকা জিতেছেন কল করুন <PHONE> অথবা ভিজিট করুন <URL>
```

The exact number or link is different in every scam, but *having* one is a strong clue, so we replace them with tags. The same [`src/clean.py`](src/clean.py) is used for training **and** by the server, so new messages are always cleaned the same way.

### Splitting

| Part | Share | Used for |
|---|---|---|
| Train | 70% | The model learns from these |
| Validation | 15% | Choosing settings and the warning threshold |
| Test | 15% | Final score, opened **once** at the end |

The split is stratified (each part keeps the same percentage of scams) and fixed with `random_state=42`, so every team member gets the same files.

---

## The models

| # | Model | Why we try it |
|---|---|---|
| 1 | **TF-IDF + Logistic Regression** (scikit-learn) | Simple, fast (< 1 ms per SMS, ~2 MB), and shows *which words* caused a Scam result |
| 2 | **Logistic Regression from scratch** (NumPy) | Proves we understand the maths: softmax, loss, gradient descent |
| 3 | **BanglaBERT** (fine-tuned) | Understands sentences, not just words, e.g. knows "কাউকে PIN দেবেন না" is a *warning*, not a scam |

**How we judge them:** confusion matrix, plus precision, recall and F1 for each group. Our main number is **Scam recall** (out of all real scams, how many we caught), because a missed scam costs someone money. Every model must also beat a "always say Normal" baseline.

Extra tests:
- **Cross-dataset:** train on BTTC, test on BanglaBarta, to check it works on data collected by other people.
- **Real-world:** test on the messages from our own phones.

### Results

*To be filled in after training.*

| Model | Accuracy | Macro-F1 | Scam precision | Scam recall | Real-world Scam recall |
|---|---|---|---|---|---|
| Baseline (always "Normal") | 0.38 | 0.18 | – | 0.00 | 0.00 |
| TF-IDF + LR | … | … | … | … | … |
| LR from scratch | … | … | … | … | … |
| BanglaBERT | … | … | … | … | … |

---

## Tech stack

| Part | Tools |
|---|---|
| Mobile app | Flutter, SMS-reading plugin, local notifications |
| Backend | Python, FastAPI, Uvicorn |
| Database | PostgreSQL |
| Machine learning | pandas, NumPy, scikit-learn, PyTorch, Hugging Face Transformers |
| Training | Google Colab (T4 GPU for BanglaBERT) |
| Hosting | Render or Hugging Face Spaces |
| Teamwork | GitHub, GitHub Issues, GitHub Actions |

---

## Project structure

```
protarona-guard/
├── data/
│   ├── raw/            # datasets exactly as downloaded (never edited, not committed)
│   ├── interim/        # merged + cleaned
│   └── processed/      # train.csv · val.csv · test.csv · realworld.csv
├── notebooks/          # 01_eda → 07_evaluation, one per stage
├── src/
│   ├── clean.py        # shared text cleaning (training AND server)
│   ├── labels.py       # our 3 groups + label mapping
│   └── data_prep.py    # raw files → clean → dedupe → split
├── server/
│   └── main.py         # FastAPI: /predict, /report, /health
├── app/                # Flutter app
├── models/             # saved models (large files not committed)
├── reports/figures/    # every chart we show in progress meetings
├── tests/              # pytest
└── docs/               # project guide, proposal, meeting notes
```

---

## Getting started

```bash
# 1. Get the code
git clone https://github.com/<your-username>/protarona-guard.git
cd protarona-guard

# 2. Set up Python
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# 3. Check that cleaning works
python src/clean.py
pytest

# 4. Build the train / val / test files (after putting the datasets in data/raw/)
python -m src.data_prep

# 5. Run the API
uvicorn server.main:app --reload
# open http://127.0.0.1:8000/docs and try /predict
```

Until the trained model is saved as `models/lr_v1.joblib`, `/predict` uses a simple keyword rule so the app can be built against a working API.

### API

```http
POST /predict
{"text": "আপনার বিকাশ একাউন্ট বন্ধ হবে, এখনই PIN দিন"}

→ 200
{"label": "Scam",
 "probs": {"Normal": 0.143, "Promotional": 0.071, "Scam": 0.785},
 "top_words": ["pin", "বন্ধ", "একাউন্ট"],
 "model": "lr_v1"}
```

```http
POST /report
{"text": "...", "model_label": "Normal", "user_label": "Scam", "model": "lr_v1"}

→ 201 {"id": 57, "status": "pending_review"}
```

---

## Roadmap

**Progress 1: Data ready**
- [ ] Datasets downloaded, labels mapped, licences checked
- [ ] Cleaning pipeline + before/after examples
- [ ] EDA charts (class counts, lengths, top words, link/phone share)
- [ ] Saved train / val / test files
- [x] Repository, folder layout and shared `clean.py`

**Progress 2: Models trained**
- [ ] TF-IDF + Logistic Regression, best C, top scam words
- [ ] NumPy Logistic Regression, loss curve, compared with scikit-learn
- [ ] BanglaBERT fine-tuned, loss curves
- [ ] Confusion matrix for each model
- [x] FastAPI `/predict` skeleton

**Progress 3: App working**
- [ ] APK on a phone showing a live scam warning
- [ ] Highlighted words + report button saving to PostgreSQL
- [ ] Cross-dataset and real-world results, threshold, error analysis
- [ ] One retraining round (v1 → v2)

---

## Team

| Name | Student ID |
|---|---|
| Hasan Mahi | 230042129 |
| Zuhaaer Mustafa Sadab | 230042132 |
| Md Shahib Al Kabir | 230042157 |

**Supervisor:** Tanjila Alam Sathi, Lecturer

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for how we work together on this repo.

---

## References

1. BTTC: A Bangla Tri-class Text Corpus for Spam, Ham, and Promotional Messages. Mendeley Data, 2026. DOI [10.17632/5wrm959d6f.1](https://doi.org/10.17632/5wrm959d6f.1)
2. M. F. Shahriyar, G. Tanbhir. *Bangalabarta: A Spam / Smishing SMS Dataset Bangla.* Mendeley Data. DOI [10.17632/jfkfbw3gzh](https://doi.org/10.17632/jfkfbw3gzh)
3. A. Bhattacharjee et al. *BanglaBERT: Language Model Pretraining and Benchmarks for Low-Resource Language Understanding Evaluation in Bangla.* Findings of NAACL 2022. [github.com/csebuetnlp/banglabert](https://github.com/csebuetnlp/banglabert)
4. G. Tanbhir et al. *Hybrid Machine Learning Model for Detecting Bangla Smishing Text Using BERT and Character-Level CNN.* arXiv:2502.01518
