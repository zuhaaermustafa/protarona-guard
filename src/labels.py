"""Our three groups and how each dataset's labels map onto them."""

LABELS = ["Normal", "Promotional", "Scam"]

# Original label (lowercased) -> our group
LABEL_MAP = {
    # BTTC
    "ham": "Normal",
    "promo": "Promotional",
    "spam": "Scam",  # includes gambling/betting promotions, which we treat as Scam
    # BanglaBarta / IEEE DataPort smishing set
    "normal": "Normal",
    "promotional": "Promotional",
    "smishing": "Scam",
    "smish": "Scam",
}


def map_label(raw) -> str | None:
    """Return our group for an original label, or None if it's unknown."""
    if raw is None:
        return None
    return LABEL_MAP.get(str(raw).strip().lower())
