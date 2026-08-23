def route_department(category):
    mapping = {
        "women": "Special Cyber Unit for Women & Child Safety",
        "financial": "Cyber Financial Crime & Rapid Recovery Cell",
        "social": "Social Media Intelligence & Cyber Forensic Wing",
        "landmark": "Critical Infrastructure & Public Asset Protection Unit",
        "harassment": "Anti-Cyber Harassment & Digital Threat Cell",
        "bullying": "Youth & Community Cyber Safety Wing",
        "child": "Special Child Cyber Protection & POCSO Investigation Taskforce",
    }

    return mapping.get((category or "").lower(), "Cyber Crime Reporting Cell")
