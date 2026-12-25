import pytest

from app.services.department_recommendation_service import (
    recommend_department,
)


@pytest.mark.parametrize(
    "category,title,description,expected_department,expected_manual_review",
    [
        (
            "Road Damage",
            "Large pothole",
            "A large pothole is damaging vehicles.",
            "Roads and Infrastructure",
            False,
        ),
        (
            "Garbage",
            "Garbage accumulation",
            "Garbage is accumulating near the road.",
            "Sanitation and Waste Management",
            False,
        ),
        (
            "Water Leakage",
            "Water pipe leakage",
            "Water is leaking continuously from a pipe.",
            "Water Supply Department",
            False,
        ),
        (
            "Broken Streetlight",
            "Streetlight not working",
            "The streetlight is not working.",
            "Electricity Department",
            False,
        ),
        (
            "Drainage",
            "Blocked drainage",
            "The drainage system is blocked.",
            "Public Works Department",
            False,
        ),
        (
            "Public Infrastructure",
            "Damaged public infrastructure",
            "Public infrastructure needs repair.",
            "Public Works Department",
            False,
        ),
        (
            "Electricity",
            "Electricity problem",
            "An electricity supply problem needs inspection.",
            "Electricity Department",
            False,
        ),
        (
            "Other",
            "Unknown civic issue",
            "Please inspect this unusual public issue.",
            "Public Works Department",
            True,
        ),
    ],
)
def test_department_recommendation(
    category,
    title,
    description,
    expected_department,
    expected_manual_review,
):
    result = recommend_department(
        category=category,
        title=title,
        description=description,
    )

    actual_department = result.get(
        "recommended_department", {}
    ).get("department_name")

    assert result["success"] is True
    assert actual_department == expected_department
    assert result["manual_review_required"] == expected_manual_review
    assert result["advisory"] is True


def test_invalid_category_rejected():
    result = recommend_department(
        category="Invalid Category",
        title="Unknown civic issue",
        description="This is an invalid category test.",
    )

    assert result["success"] is False