"""
Shared text cleaning for Protarona Guard.

The SAME function is used in two places:
  1. when we prepare the training data (src/data_prep.py)
  2. when the server receives a new SMS (server/main.py)

If the two ever clean text differently, the model sees words it never
learned and its accuracy drops in real use (training-serving skew).
So never copy this code somewhere else: always import it.
"""

import re
import unicodedata

# Characters that sneak in from copy-paste and are invisible on screen.
# We keep U+200C / U+200D (ZWNJ / ZWJ) because they change how some
# Bangla conjuncts are displayed.
INVISIBLE = re.compile("[​⁠﻿]")

# Links: full URLs, www. links, and bare short links like bit.ly/abc
URL = re.compile(
    r"(https?://\S+|www\.\S+|\b\S+\.(?:com|ly|xyz|net|bd|me|io|org|info)\b\S*)",
    re.IGNORECASE,
)

# Bangladeshi mobile numbers, with or without +88, including numbers
# that are already masked in the datasets (e.g. 01712XXXXX).
PHONE = re.compile(r"(?:\+?88)?0?1[3-9][0-9x]{7,8}", re.IGNORECASE)

# Money amounts like 50, 50,000, 49.5 tk, 500 taka, 500 টাকা
AMOUNT = re.compile(r"\d[\d,]*(?:\.\d+)?\s*(?:tk|taka|৳)?", re.IGNORECASE)

# Bangla digits -> English digits, so ৫০ and 50 are the same token
BN_DIGITS = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")

# Punctuation we turn into spaces (Bangla danda । included)
PUNCT = re.compile(r"[!?।,.:;\"'()\[\]{}…\-–—]+")

MULTI_SPACE = re.compile(r"\s+")


def clean(text: str) -> str:
    """Clean one SMS so that the same thing always looks the same.

    >>> clean("অভিনন্দন! আপনি ৫০,০০০ টাকা জিতেছেন। কল করুন 01712XXXXX")
    'অভিনন্দন আপনি <AMOUNT> টাকা জিতেছেন কল করুন <PHONE>'
    """
    t = unicodedata.normalize("NFC", str(text))
    t = INVISIBLE.sub("", t)

    # Lowercase first, so our tags below stay in capitals.
    # (Bangla has no capital letters, so only English changes.)
    t = t.lower()

    # Order matters: links first, so numbers inside a link aren't masked twice.
    t = URL.sub(" <URL> ", t)
    t = t.translate(BN_DIGITS)
    t = PHONE.sub(" <PHONE> ", t)
    t = AMOUNT.sub(" <AMOUNT> ", t)

    t = PUNCT.sub(" ", t)
    return MULTI_SPACE.sub(" ", t).strip()


if __name__ == "__main__":
    examples = [
        "অভিনন্দন! আপনি ৫০,০০০ টাকা জিতেছেন। কল করুন 01712XXXXX অথবা ভিজিট করুন https://bit.ly/abc12",
        "আপনার বিকাশ একাউন্ট বন্ধ হবে, এখনই PIN দিন",
        "মাত্র ৪৯ টাকায় ৫ জিবি ইন্টারনেট, মেয়াদ ৭ দিন",
    ]
    for e in examples:
        print("BEFORE:", e)
        print("AFTER: ", clean(e))
        print()
