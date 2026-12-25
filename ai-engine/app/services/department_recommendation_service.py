from app.core.config import SUPPORTED_CATEGORIES
from app.services.severity_service import assess_severity


# ==========================================
# DEPARTMENT DATABASE MAPPING
# ==========================================

DEPARTMENTS = {
    "Electricity Department": {
        "id": "9d715ad5-362f-4c69-bbbf-90fcf6938491",
        "categories": [
            "Broken Streetlight",
            "Electricity",
        ],
    },

    "Public Works Department": {
        "id": "b1a3cc87-fc67-4190-a09f-630abed539a4",
        "categories": [
            "Drainage",
            "Public Infrastructure",
            "Other",
        ],
    },

    "Roads and Infrastructure": {
        "id": "1052458d-d552-4b59-aa31-190d624a7c27",
        "categories": [
            "Road Damage",
        ],
    },

    "Sanitation and Waste Management": {
        "id": "7ad019f7-3398-47e5-bfe1-ceba61ceca63",
        "categories": [
            "Garbage",
        ],
    },

    "Water Supply Department": {
        "id": "cd9ed776-1a77-4e51-be3a-80da2462b41e",
        "categories": [
            "Water Leakage",
        ],
    },
}


# ==========================================
# DEPARTMENT RECOMMENDATION
# ==========================================

def recommend_department(
    category: str,
    title: str,
    description: str,
) -> dict:

    """
    Recommend a municipal department using the
    predicted complaint category.

    Severity is calculated separately to help
    determine urgency.

    This recommendation is advisory.
    """

    category = category.strip()

    if category not in SUPPORTED_CATEGORIES:
        return {
            "success": False,
            "message": "Unsupported complaint category.",
            "advisory": True,
        }

    recommended_department = None

    for department_name, department_data in DEPARTMENTS.items():

        if category in department_data["categories"]:

            recommended_department = {
                "department_name": department_name,
                "department_id": department_data["id"],
            }

            break

    if recommended_department is None:
        return {
            "success": False,
            "message": "No department mapping found.",
            "category": category,
            "manual_review_required": True,
            "advisory": True,
        }

    # Calculate complaint severity
    severity_result = assess_severity(
        title=title,
        description=description,
    )

    manual_review_required = category == "Other"

    if manual_review_required:
        explanation = (
            "The complaint belongs to the Other category. "
            "Public Works Department is suggested as a provisional "
            "routing destination, but manual review is required."
        )
    else:
        explanation = (
            f"The {category} category is mapped to "
            f"{recommended_department['department_name']}."
        )

    return {
        "success": True,

        "complaint_category": category,

        "recommended_department": recommended_department,

        "severity": {
            "level": severity_result["severity"],
            "score": severity_result["severity_score"],
            "priority": severity_result["priority"],
        },

        "manual_review_required": manual_review_required,

        "explanation": explanation,

        "recommendation_method": (
            "CivicPulse AI Category-Based Department Recommendation"
        ),

        "advisory": True,
    }