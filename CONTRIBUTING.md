# How we work on this repo

## Branches

- `main` always works. Nobody pushes to it directly.
- Make a branch for each task: `feature/cleaning`, `feature/predict-api`, `fix/phone-regex`.

```bash
git checkout main
git pull
git checkout -b feature/your-task
# ... work ...
git add .
git commit -m "Add Bangla digit conversion to clean()"
git push -u origin feature/your-task
```

Then open a **Pull Request** on GitHub. Another member reviews it before merging.

## Issues

Every task is a GitHub Issue, assigned to one person, with a label:
`data` · `ml` · `backend` · `app` · `docs`.

Mention the issue in your PR (`Closes #12`) so it closes automatically.

## Rules that keep our results honest

1. Never edit `data/raw/`. Change things in code.
2. Always clean text with `src/clean.py`. Never copy the cleaning code elsewhere.
3. Split once (`random_state=42`) and never re-split.
4. Never look at the test set while choosing settings. Use validation.
5. Never train on `realworld.csv`.

## Before you push

```bash
pytest
```

GitHub Actions runs the same tests on every pull request.

## Large files

Datasets and model files are not committed (see `.gitignore`). Share models through Google Drive and write the link in `models/README.md`.
