import logging

from app.services.image_recognition_service import (
    recognize_civic_image
)

logger = logging.getLogger("civicpulse.combined_analysis")


def analyze_complaint(
    classifier,
    title: str,
    description: str,
    image_bytes: bytes
) -> dict:

    # STEP 1: TEXT CLASSIFICATION
    text_result = classifier.classify(
        title=title,
        description=description
    )

    text_category = text_result["category"]

    text_manual_review = text_result.get(
        "manual_review_required", False
    )

    # STEP 2: IMAGE RECOGNITION
    try:
        image_result = recognize_civic_image(image_bytes)

        image_classification = classifier.classify_visual_description(
            description=image_result["description"]
        )

        image_category = image_classification["category"]

        image_manual_review = image_classification.get(
            "manual_review_required", False
        )

        image_analysis = {
            "success": True,
            "description": image_result["description"],
            "category": image_category,
            "confidence": image_classification["confidence"],
            "model": image_classification["model_name"],
            "classification_method": image_classification[
                "classification_method"
            ],
            "manual_review_required": image_manual_review
        }

        # STEP 3: COMPARE PREDICTIONS
        predictions_match = (
            text_category == image_category
            and image_category is not None
        )

        # STEP 4: CHECK CONFIDENCE AND MANUAL REVIEW
        manual_review_required = (
            text_manual_review
            or image_manual_review
            or not predictions_match
        )

        if not manual_review_required:

            recommendation_status = "MATCHED"
            combined_category = text_category

            message = (
                "Text and image predictions match, "
                "and neither requires manual verification."
            )

        else:

            recommendation_status = "REVIEW_REQUIRED"
            combined_category = None

            if not predictions_match:
                message = (
                    "Text and image predictions disagree. "
                    "Manual verification is required."
                )

            else:
                message = (
                    "Predictions match, but one or more AI results "
                    "have low confidence or require manual review."
                )

    except Exception:

        logger.exception(
            "Image analysis unavailable. Manual review required."
        )

        predictions_match = False
        recommendation_status = "REVIEW_REQUIRED"
        combined_category = None

        image_analysis = {
            "success": False,
            "description": None,
            "category": None,
            "confidence": 0.0,
            "model": "Moondream",
            "classification_method": "unavailable",
            "manual_review_required": True,
            "error": "Image recognition is unavailable."
        }

        message = (
            "Text classification completed, but image analysis failed. "
            "Manual verification is required."
        )

    # STEP 5: FINAL RESULT
    result = {
        "success": True,

        "text_analysis": {
            "category": text_category,
            "confidence": text_result["confidence"],
            "model": text_result["model_name"],
            "manual_review_required": text_manual_review
        },

        "image_analysis": image_analysis,

        "combined_recommendation": {
            "category": combined_category,
            "status": recommendation_status,
            "predictions_match": predictions_match,
            "manual_review_required": (
                recommendation_status == "REVIEW_REQUIRED"
            ),
            "message": message
        },

        "advisory": True
    }

    logger.info(
        "Combined analysis completed | Text: %s | Image: %s | Status: %s",
        text_category,
        image_analysis["category"],
        recommendation_status
    )

    return result