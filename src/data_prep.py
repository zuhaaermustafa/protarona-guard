"""
Build train / val / test files from the raw datasets.

Steps (in this order, to avoid data leakage):
  1. load each raw CSV and map its labels to our 3 groups
  2. clean every message with src/clean.py
  3. drop empty rows and exact duplicates (after cleaning)
  4. stratified split: 70% train, 15% validation, 15% test
  5. save to data/processed/

Run from the repo root:
    python -m src.data_prep

Before the first run, check the real column names of each file
(e.g. `pd.read_csv("data/raw/BTTC.csv").columns`) and fix SOURCES below.
"""

from pathlib import Path

import pandas as pd
from sklearn.model_selection import train_test_split

from src.clean import clean
from src.labels import map_label

RAW = Path("data/raw")
INTERIM = Path("data/interim")
PROCESSED = Path("data/processed")

# file name, text column, label column, short source name
SOURCES = [
    ("BTTC.csv", "Text", "Label", "bttc"),
    ("BanglaBarta.csv", "text", "label", "banglabarta"),
]

SEED = 42  # same split for every team member


def load_source(file, text_col, label_col, source) -> pd.DataFrame:
    df = pd.read_csv(RAW / file)
    missing = {text_col, label_col} - set(df.columns)
    if missing:
        raise KeyError(
            f"{file}: column(s) {missing} not found. Real columns: {list(df.columns)}"
        )
    out = pd.DataFrame(
        {
            "raw_text": df[text_col],
            "label": df[label_col].map(map_label),
            "source": source,
        }
    )
    return out


def build() -> None:
    frames = [load_source(*s) for s in SOURCES if (RAW / s[0]).exists()]
    if not frames:
        raise FileNotFoundError(f"No dataset files found in {RAW}/. See data/README.md.")
    data = pd.concat(frames, ignore_index=True)
    print("Loaded:", len(data))

    data = data.dropna(subset=["raw_text", "label"])
    data["text"] = data["raw_text"].map(clean)
    data = data[data["text"].str.len() > 0]
    print("After removing empty / unlabelled rows:", len(data))

    data = data.drop_duplicates(subset="text")
    print("After removing duplicates:", len(data))
    print(data.groupby(["source", "label"]).size(), "\n")

    INTERIM.mkdir(parents=True, exist_ok=True)
    data.to_csv(INTERIM / "merged_clean.csv", index=False)

    train, temp = train_test_split(
        data, test_size=0.30, stratify=data["label"], random_state=SEED
    )
    val, test = train_test_split(
        temp, test_size=0.50, stratify=temp["label"], random_state=SEED
    )

    PROCESSED.mkdir(parents=True, exist_ok=True)
    for name, part in [("train", train), ("val", val), ("test", test)]:
        part[["text", "label", "source"]].to_csv(PROCESSED / f"{name}.csv", index=False)
        shares = part["label"].value_counts(normalize=True).round(3).to_dict()
        print(f"{name:5s} {len(part):6d}  {shares}")


if __name__ == "__main__":
    build()
