from src.clean import clean
from src.labels import map_label


def test_masks_url_phone_amount():
    out = clean("অভিনন্দন! আপনি ৫০,০০০ টাকা জিতেছেন। কল করুন 01712XXXXX অথবা ভিজিট করুন https://bit.ly/abc12")
    assert "<URL>" in out
    assert "<PHONE>" in out
    assert "<AMOUNT>" in out
    assert "bit.ly" not in out


def test_bangla_and_english_digits_match():
    assert clean("৫০ টাকা") == clean("50 টাকা")


def test_english_lowercased_tags_kept():
    out = clean("Your PIN, visit www.example.com")
    assert "pin" in out
    assert "<URL>" in out


def test_invisible_characters_removed():
    assert clean("বিকাশ​একাউন্ট") == "বিকাশএকাউন্ট"


def test_same_scam_with_different_numbers_becomes_identical():
    a = clean("কল করুন 01712345678")
    b = clean("কল করুন 01898765432")
    assert a == b


def test_label_mapping():
    assert map_label("HAM") == "Normal"
    assert map_label(" Promo ") == "Promotional"
    assert map_label("Smishing") == "Scam"
    assert map_label("unknown") is None
