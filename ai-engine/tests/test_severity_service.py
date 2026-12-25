import pytest

from app.services.severity_service import assess_severity


@pytest.mark.parametrize(
    "title,description,expected",
    [
        ("Dangerous live electric wire", "An exposed live wire is hanging near a public road.", "Critical"),
        ("Large pothole", "A large pothole is creating danger for vehicles.", "High"),
        ("Water leakage", "Water leakage is occurring near the main road.", "Medium"),
        ("Minor road crack", "A small cosmetic crack is visible on the footpath.", "Low"),
        ("Building collapse", "A building collapse has created a dangerous situation.", "Critical"),
        ("Blocked main road", "A blocked main road is affecting traffic.", "High"),
        ("Garbage accumulation", "Garbage accumulation is creating an unpleasant smell.", "Medium"),
        ("General complaint", "Please inspect this public area.", "Low"),
        ("Exposed electrical wiring", "Exposed electrical wiring is creating an electrical shock risk.", "Critical"),
        ("Continuous water pipe leakage", "The water pipe is leaking continuously into the street.", "High"),
        ("Blocked drainage system", "The drainage system is blocked and needs cleaning.", "Medium"),
        ("Overflowing garbage", "Garbage is overflowing near the public road.", "Medium"),
        ("Badly damaged footpath", "The badly damaged footpath needs repair.", "High"),
    ],
)
def test_severity_assessment(title, description, expected):
    result = assess_severity(title, description)

    assert result["severity"] == expected
    assert isinstance(result["severity_score"], (int, float))
    assert isinstance(result["priority"], str)