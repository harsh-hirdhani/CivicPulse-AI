import pytest
from pydantic import ValidationError

from app.schemas.issue import IssueCreate


def valid_issue():
    return {
        "title": "Large pothole on road",
        "description": "A large pothole is damaging vehicles.",
        "category": "Road Damage"
    }


def test_valid_issue():
    issue = IssueCreate(**valid_issue())
    assert issue.category == "Road Damage"


def test_title_whitespace_removed():
    data = valid_issue()
    data["title"] = "  Road Damage  "

    issue = IssueCreate(**data)
    assert issue.title == "Road Damage"


def test_description_whitespace_removed():
    data = valid_issue()
    data["description"] = "  Road is damaged badly.  "

    issue = IssueCreate(**data)
    assert issue.description == "Road is damaged badly."


def test_invalid_short_title():
    data = valid_issue()
    data["title"] = "Road"

    with pytest.raises(ValidationError):
        IssueCreate(**data)


def test_invalid_short_description():
    data = valid_issue()
    data["description"] = "Too short"

    with pytest.raises(ValidationError):
        IssueCreate(**data)


def test_invalid_category():
    data = valid_issue()
    data["category"] = "Unknown Category"

    with pytest.raises(ValidationError):
        IssueCreate(**data)


def test_coordinates_provided_together():
    data = valid_issue()
    data["latitude"] = 26.9124
    data["longitude"] = 75.7873

    issue = IssueCreate(**data)
    assert issue.latitude == 26.9124


def test_missing_longitude():
    data = valid_issue()
    data["latitude"] = 26.9124

    with pytest.raises(ValidationError):
        IssueCreate(**data)


def test_invalid_latitude():
    data = valid_issue()
    data["latitude"] = 100
    data["longitude"] = 75.7873

    with pytest.raises(ValidationError):
        IssueCreate(**data)


def test_invalid_longitude():
    data = valid_issue()
    data["latitude"] = 26.9124
    data["longitude"] = 200

    with pytest.raises(ValidationError):
        IssueCreate(**data)


def test_empty_address_becomes_none():
    data = valid_issue()
    data["address"] = "   "

    issue = IssueCreate(**data)
    assert issue.address is None