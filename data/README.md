# Data

Dataset files are **not committed** to this repo (size and licence). Each member downloads them once.

## 1. Download

| File to save as | Source |
|---|---|
| `data/raw/BTTC.csv` | https://data.mendeley.com/datasets/5wrm959d6f |
| `data/raw/BanglaBarta.csv` | https://data.mendeley.com/datasets/jfkfbw3gzh |

Never edit files in `raw/`. Every change happens in code, so anyone can rebuild everything from the originals.

## 2. Check the column names

```python
import pandas as pd
print(pd.read_csv("data/raw/BTTC.csv").columns)
print(pd.read_csv("data/raw/BanglaBarta.csv").columns)
```

If they differ from what `src/data_prep.py` expects, update the `SOURCES` list at the top of that file.

## 3. Build the splits

```bash
python -m src.data_prep
```

This creates:

| Folder | Contents |
|---|---|
| `interim/merged_clean.csv` | Both datasets, labels mapped, cleaned, duplicates removed |
| `processed/train.csv` | 70%, for training |
| `processed/val.csv` | 15%, for choosing settings |
| `processed/test.csv` | 15%, final score only |

## 4. Real-world test set

`processed/realworld.csv` holds the 50–100 messages from our own phones (columns `text,label`).

- Replace names, phone numbers, account numbers and amounts with `<NAME>`, `<PHONE>`, `<ACCOUNT>`, `<AMOUNT>` **before** saving.
- Two members label each message independently and discuss disagreements.
- Never used for training or tuning.
- Not committed, since these are personal messages.
