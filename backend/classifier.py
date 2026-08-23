import re


CATEGORY_KEYWORDS = {
    "women": [
        "women", "woman", "child", "minor", "harassment", "stalking", "abuse",
        "blackmail", "extortion", "sexual", "lewd", "obscene", "morphing",
        "defamation", "threat", "rape", "molest", "assault", "safety"
    ],
    "financial": [
        "fraud", "scam", "bank", "upi", "transaction", "payment", "loan",
        "credit", "debit", "wallet", "otp", "phishing", "investment", "crypto",
        "stock", "trading", "account", "cyber fraud", "money", "transfer"
    ],
    "social": [
        "instagram", "facebook", "twitter", "x.com", "telegram", "whatsapp",
        "social media", "fake account", "impersonation", "profile", "deepfake",
        "doxxing", "hateful", "hacking", "account hacked", "takedown"
    ],
    "landmark": [
        "landmark", "monument", "heritage", "fort", "gateway", "railway", "airport",
        "public asset", "drone", "mapping", "portal", "website attack", "vandalism"
    ],
    "harassment": [
        "harassment", "bully", "abusive", "threatening calls", "spam", "doxxing",
        "poisoning", "blackmail", "intimidation", "humiliation", "online abuse"
    ],
    "bullying": [
        "bullying", "trolling", "hate raid", "meme", "rumor", "smear", "mobbing",
        "humiliate", "targeted", "anonymous", "group attack", "cyber bully"
    ],
    "child": [
        "child", "minor", "grooming", "child sexual", "porn", "exploit", "kidnapping",
        "online abuse", "school", "teen", "student", "predator"
    ],
}


def _normalize(text):
    if text is None:
        return ""
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    return " ".join(text.split())


def predict_category(description):
    text = _normalize(description)
    if not text:
        return "financial", 0.42

    scores = {}
    matches = {}

    for category, keywords in CATEGORY_KEYWORDS.items():
        found = []
        for keyword in keywords:
            if keyword in text:
                found.append(keyword)
        scores[category] = len(found)
        matches[category] = found

    best_category, best_score = max(scores.items(), key=lambda item: item[1])

    if best_score == 0:
        return "financial", 0.42

    # Confidence rises with stronger keyword matches and phrase density.
    confidence = min(0.97, 0.55 + (best_score * 0.08))
    return best_category, round(confidence, 2)
