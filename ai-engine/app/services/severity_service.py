import re


SEVERITY_RULES = {
    "critical": {
        "keywords": [
            "life threatening",
            "life-threatening",
            "major accident",
            "building collapse",
            "electrical fire",
            "live electric wire",
            "exposed live wire",
            "exposed electrical wiring",
            "exposed electrical wire",
            "major flooding",
            "sewage overflow",
            "dangerous gas leak",
            "electrical shock risk",
        ],
        "points": 40,
    },

    "high": {
        "keywords": [
            "large pothole",
            "deep pothole",
            "road collapse",
            "water pipe burst",
            "major water leakage",
            "major leakage",
            "pipe leaking continuously",
            "water pipe is leaking continuously",
            "leaking continuously",
            "continuous water flow",
            "broken electric pole",
            "fallen tree",
            "blocked main road",
            "overflowing drain",
            "open manhole",
            "severe damage",
            "badly damaged footpath",
        ],
        "points": 25,
    },

    "medium": {
        "keywords": [
            "water leakage",
            "water pipe leaking",
            "water is flowing continuously",
            "garbage accumulation",
            "garbage overflowing",
            "overflowing garbage",
            "drain blockage",
            "drain blocked",
            "drainage system is blocked",
            "dirty water is accumulating",
            "streetlight not working",
            "damaged footpath",
            "footpath is badly damaged",
            "road cracks",
            "mosquito breeding",
            "overflowing dustbin",
            "electric pole is damaged",
            "exposed wiring",
        ],
        "points": 15,
    },

    "low": {
        "keywords": [
            "minor crack",
            "minor road crack",
            "small pothole",
            "minor garbage",
            "slightly damaged",
            "cosmetic damage",
        ],
        "points": 5,
    },
}


def assess_severity(title: str, description: str) -> dict:
    """
    Estimate civic complaint severity using transparent keyword rules.

    The highest matching severity level determines the score.
    Multiple matching keywords do not automatically increase severity.

    This is an advisory assessment, not a final safety determination.
    """

    text = f"{title} {description}".lower()
    text = re.sub(r"\s+", " ", text).strip()

    matched_indicators = []
    highest_score = 0

    for level, rule in SEVERITY_RULES.items():

        level_matches = []

        for keyword in rule["keywords"]:
            if keyword in text:
                level_matches.append(keyword)

        if level_matches:
            matched_indicators.extend(level_matches)

            highest_score = max(
                highest_score,
                rule["points"]
            )

    score = highest_score

    if score >= 40:
        severity = "Critical"
        priority = "Immediate Attention"

    elif score >= 25:
        severity = "High"
        priority = "Urgent"

    elif score >= 15:
        severity = "Medium"
        priority = "Normal"

    else:
        severity = "Low"
        priority = "Routine"

    if matched_indicators:
        explanation = (
            "Severity estimated using the highest matching "
            "complaint severity indicators."
        )
    else:
        explanation = (
            "No predefined severity indicators detected. "
            "Manual assessment may be required."
        )

    return {
        "success": True,
        "severity": severity,
        "severity_score": score,
        "priority": priority,
        "matched_indicators": matched_indicators,
        "explanation": explanation,
        "assessment_method": "CivicPulse Rule-Based Severity Engine",
        "advisory": True,
    }