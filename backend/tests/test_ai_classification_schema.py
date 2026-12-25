
import pytest
from pydantic import ValidationError

from app.schemas.ai_classification import AIClassificationRequest


def valid_request():
    return {
        "title": "Road Damage",
        "description": "A large pothole is damaging vehicles."
    }


def test_valid_classification_request():
    result = AIClassificationRequest(**valid_request())
    assert result.title == "Road Damage"


def test_missing_title():
    data = valid_request()
    data.pop("title")

    with pytest.raises(ValidationError):
        AIClassificationRequest(**data)


def test_missing_description():
    data = valid_request()
    data.pop("description")

    with pytest.raises(ValidationError):
        AIClassificationRequest(**data)


def test_title_too_short():
    data = valid_request()
    data["title"] = "Road"

    with pytest.raises(ValidationError):
        AIClassificationRequest(**data)


def test_description_too_short():
    data = valid_request()
    data["description"] = "Too short"

    with pytest.raises(ValidationError):
        AIClassificationRequest(**data)


def test_title_too_long():
    data = valid_request()
    data["title"] = "A" * 151

    with pytest.raises(ValidationError):
        AIClassificationRequest(**data)


def test_description_too_long():
    data = valid_request()
    data["description"] = "A" * 2001

    with pytest.raises(ValidationError):
        AIClassificationRequest(**data)
