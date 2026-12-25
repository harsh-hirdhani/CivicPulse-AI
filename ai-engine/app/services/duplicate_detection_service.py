import re
from difflib import SequenceMatcher


def preprocess_text(text: str) -> str:
    """
    Normalize complaint text before comparison.
    """

    text = text.lower()

    text = re.sub(r"[^a-z0-9\s]", " ", text)

    text = re.sub(r"\s+", " ", text).strip()

    return text


def calculate_similarity(text1: str, text2: str) -> float:
    """
    Calculate text similarity using SequenceMatcher.
    """

    processed1 = preprocess_text(text1)
    processed2 = preprocess_text(text2)

    if not processed1 or not processed2:
        return 0.0

    similarity = SequenceMatcher(
        None,
        processed1,
        processed2
    ).ratio()

    return round(similarity * 100, 2)


def detect_duplicate(
    new_title: str,
    new_description: str,
    existing_complaints: list
) -> dict:
    """
    Compare a new complaint against existing complaints.
    """

    new_text = f"{new_title} {new_description}"

    potential_duplicates = []

    for complaint in existing_complaints:

        existing_title = complaint.get("title", "")
        existing_description = complaint.get("description", "")

        existing_text = (
            f"{existing_title} {existing_description}"
        )

        similarity = calculate_similarity(
            new_text,
            existing_text
        )

        if similarity >= 70:

            potential_duplicates.append({
                "complaint_id": complaint.get("id"),
                "title": existing_title,
                "similarity_score": similarity,
                "review_required": True
            })

    potential_duplicates.sort(
        key=lambda item: item["similarity_score"],
        reverse=True
    )

    return {
        "success": True,
        "potential_duplicate_found": len(potential_duplicates) > 0,
        "total_matches": len(potential_duplicates),
        "potential_duplicates": potential_duplicates,
        "threshold": 70,
        "message": (
            "Potential duplicate complaints detected. "
            "Manual review is recommended."
            if potential_duplicates
            else "No potential duplicates detected."
        ),
        "advisory": True
    }