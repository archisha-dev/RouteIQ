import re


CATEGORY_KEYWORDS = {
    "women": [
        "women", "woman", "female", "girl", "stalking", "abuse", "blackmail", 
        "defamation", "obscene", "lewd", "threat", "sexual", "harassment", 
        "voyeurism", "morphing", "impersonation", "consent", "privacy", "nude"
    ],
    "financial": [
        "fraud", "scam", "upi", "bank", "transaction", "wallet", "phishing", 
        "loan", "otp", "qr", "paytm", "gpay", "phonepe", "payment", "credit", 
        "debit", "kyc", "money", "refund", "transfer", "crypto", "cashback", 
        "investment", "debit card", "credit card", "extortion", "call"
    ],
    "social": [
        "instagram", "facebook", "telegram", "twitter", "whatsapp", "account", 
        "impersonation", "fake", "deepfake", "hacked", "hack", "compromised", 
        "clone", "profile", "password"
    ],
    "landmark": [
        "landmark", "fort", "heritage", "portal", "drone", "monument", 
        "website", "critical", "infrastructure", "government", "spoofing"
    ],
    "harassment": [
        "harassment", "abusive", "calls", "spam", "doxxing", "threatening", 
        "extortion", "intimidation", "threat", "messages"
    ],
    "bullying": [
        "bullying", "trolling", "meme", "rumor", "smear", "hate", 
        "shaming", "slander", "insult", "humiliation"
    ],
    "child": [
        "child", "minor", "grooming", "exploit", "sexual", "school", 
        "student", "kid", "teen", "children"
    ],
}


def _normalize(text):
    if text is None:
        return ""
    text = str(text).lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    return " ".join(text.split())


def confidence_score(description, amount=0, category="financial"):
    text = _normalize(description)
    amount_value = float(amount or 0)
    cat_key = (category or "financial").lower()

    matched_indicators = []
    
    # Check category specific keywords
    for keyword in CATEGORY_KEYWORDS.get(cat_key, []):
        if keyword in text and keyword not in matched_indicators:
            matched_indicators.append(keyword)
            
    # Also check across all categories if none matched
    if not matched_indicators:
        for cat, kw_list in CATEGORY_KEYWORDS.items():
            for keyword in kw_list:
                if keyword in text and keyword not in matched_indicators:
                    matched_indicators.append(keyword)

    # Base pattern score calculation
    base = 40
    base += min(45, len(matched_indicators) * 12)

    if amount_value >= 100000:
        base += 15
    elif amount_value >= 20000:
        base += 10
    elif amount_value >= 1000:
        base += 5

    if any(word in text for word in ["urgent", "immediate", "threat", "blackmail", "extortion", "fake", "scam"]):
        base += 8

    pattern_score = max(25, min(98, base))
    return round(float(pattern_score), 1), matched_indicators[:10]


def recoverability_score(category, timestamp=None):
    category = (category or "").lower()

    recovery_map = {
        "financial": (82.0, "High"),
        "women": (76.0, "High"),
        "child": (71.0, "High"),
        "harassment": (68.0, "Medium"),
        "social": (66.0, "Medium"),
        "bullying": (62.0, "Medium"),
        "landmark": (58.0, "Medium"),
    }

    return recovery_map.get(category, (60.0, "Medium"))
