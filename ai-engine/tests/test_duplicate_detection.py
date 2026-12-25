import pytest

from app.services.duplicate_detection_service import (
    detect_duplicate,
    calculate_similarity,
)


EXISTING_COMPLAINTS = [
    {
        "id": "ISSUE001",
        "title": "Large pothole near railway station",
        "description": "A large pothole is creating problems for vehicles near the railway station.",
    },
    {
        "id": "ISSUE002",
        "title": "Garbage near public park",
        "description": "Garbage is scattered around the public park.",
    },
    {
        "id": "ISSUE003",
        "title": "Broken streetlight",
        "description": "The streetlight near the main road is not working.",
    },
]


@pytest.mark.parametrize(
    "title,description,expected",
    [
        (
            "Huge pothole beside railway station",
            "A large pothole is creating problems for vehicles near the railway station.",
            True,
        ),
        (
            "Garbage near public park",
            "Garbage is scattered around the public park.",
            True,
        ),
        (
            "Water leakage near school",
            "A water pipe is leaking outside the government school.",
            False,
        ),
        (
            "Streetlight not working",
            "The streetlight near the main road is not working.",
            True,
        ),
    ],
)
def test_duplicate_detection(title, description, expected):
    result = detect_duplicate(
        new_title=title,
        new_description=description,
        existing_complaints=EXISTING_COMPLAINTS,
    )

    assert result["potential_duplicate_found"] is expected


def test_calculate_similarity_returns_valid_score():
    score = calculate_similarity(
        "Large pothole near railway station",
        "Huge pothole beside railway station",
    )

    assert isinstance(score, (int, float))
    assert 0 <= score <= 100