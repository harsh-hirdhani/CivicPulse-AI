import pytest

from app.services.classification_service import ComplaintClassifier


@pytest.fixture(scope="module")
def classifier():
    instance = ComplaintClassifier()

    result = instance.load_model()

    assert result is not False

    return instance


@pytest.mark.parametrize(
    "description,expected",
    [
        ("A large pothole and cracks on the road.", "Road Damage"),
        ("Garbage and rubbish scattered near the roadside.", "Garbage"),
        ("Water leaking from a broken pipe.", "Water Leakage"),
        ("A broken streetlight and damaged lamp post.", "Broken Streetlight"),
        ("A blocked drain causing severe waterlogging.", "Drainage"),
        ("A pothole filled with rainwater and a small puddle.", "Road Damage"),
        ("A large pothole with garbage scattered nearby.", None),
        ("A pothole beside a leaking water pipe.", None),
        ("A broken streetlight with exposed electrical wires.", None),
        ("No potholes are visible, but garbage is scattered nearby.", "Garbage"),
    ],
)
def test_visual_classification(classifier, description, expected):
    result = classifier.classify_visual_description(description)

    assert result["category"] == expected