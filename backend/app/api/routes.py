from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, HTTPException, Depends, status
from supabase import Client
from app.core.supabase import supabase
from pydantic import BaseModel, Field

from app.schemas.issue import IssueCreate

from app.schemas.issue_update import (
    AdminRemarkCreate,
    AdminStatusUpdate,
    DepartmentStatusUpdate,
)

from app.schemas.ai_classification import AIClassificationRequest

from app.services.issue_service import prepare_issue
from app.services.ai_client import (
    classify_complaint_with_ai,
    recommend_department_with_ai,
)

from app.core.security import (
    get_user_database,
    get_current_user,
    get_current_profile,
    require_admin,
    require_department,
)

router = APIRouter()


# Explicit complaint fields returned by the API
ISSUE_RESPONSE_FIELDS = (
    "id, user_id, title, description, category, severity, "
    "status, address, latitude, longitude, "
    "created_at, updated_at, department_id, "
    "ai_predicted_category, ai_confidence, "
    "ai_model_name, ai_explanation"
)


class DuplicateCheckRequest(BaseModel):
    title: str = Field(min_length=5, max_length=150)
    description: str = Field(min_length=10, max_length=2000)


class DepartmentRecommendationRequest(BaseModel):
    issue_id: UUID


# API STATUS
@router.get("/status")
async def get_api_status():
    return {
        "success": True,
        "message": "CivicPulse AI API is working!",
        "backend": "FastAPI",
        "project": "CivicPulse AI"
    }
# PUBLIC HOMEPAGE STATISTICS
@router.get("/public/stats")
async def get_public_issue_stats():
    try:
        response = supabase.rpc(
            "get_public_issue_stats"
        ).execute()

        stats = response.data

        if not isinstance(stats, dict):
            raise HTTPException(
                status_code=503,
                detail="Statistics unavailable."
            )

        return {
            "success": True,
            "stats": {
                "total": int(stats["total"]),
                "resolved": int(stats["resolved"]),
                "active": int(stats["active"])
            }
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Public statistics error:", repr(error))
        raise HTTPException(
            status_code=503,
            detail="Public statistics are temporarily unavailable."
        ) from error

# AI COMPLAINT CLASSIFICATION
@router.post("/ai/classify")
async def classify_complaint(
    request: AIClassificationRequest,
    user=Depends(get_current_user)
):
    try:
        result = await classify_complaint_with_ai(
            title=request.title.strip(),
            description=request.description.strip()
        )

        return {
            "success": True,
            "message": "AI complaint classification completed successfully!",
            "user_id": str(user.id),
            "ai_recommendation": result
        }

    except HTTPException:
        raise

    except Exception as error:
        print("AI classification error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to classify complaint."
        ) from error


# CHECK POTENTIAL DUPLICATE COMPLAINTS
@router.post("/issues/check-duplicates")
async def check_issue_duplicates(
    request: DuplicateCheckRequest,
    db: Client = Depends(get_user_database),
    user=Depends(get_current_user)
):
    try:
        response = db.rpc(
            "check_issue_duplicates",
            {
                "p_title": request.title.strip(),
                "p_description": request.description.strip()
            }
        ).execute()

        result = response.data

        if not result:
            raise HTTPException(
                status_code=500,
                detail="Duplicate detection returned no result."
            )

        analysis = result[0]

        return {
            "success": True,
            "message": "Duplicate checking completed successfully.",
            "duplicate_analysis": {
                "potential_duplicate_found": analysis[
                    "potential_duplicate_found"
                ],
                "total_matches": analysis["total_matches"],
                "highest_similarity": analysis[
                    "highest_similarity"
                ],
                "advisory": True
            }
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Duplicate detection error:", repr(error))

        raise HTTPException(
            status_code=503,
            detail="Duplicate detection is currently unavailable."
        ) from error


# CREATE COMPLAINT
@router.post("/issues", status_code=status.HTTP_201_CREATED)
async def create_issue(
    issue: IssueCreate,
    db: Client = Depends(get_user_database),
    user=Depends(get_current_user)
):
    try:
        issue_data = prepare_issue(issue)
        issue_data["user_id"] = str(user.id)

        issue_data["ai_predicted_category"] = None
        issue_data["ai_confidence"] = None
        issue_data["ai_model_name"] = None
        issue_data["ai_explanation"] = None

        try:
            ai_result = await classify_complaint_with_ai(
                title=issue.title.strip(),
                description=issue.description.strip()
            )

            issue_data["ai_predicted_category"] = (
                ai_result["category"]
            )

            issue_data["ai_confidence"] = (
                ai_result["confidence"]
            )

            issue_data["ai_model_name"] = (
                ai_result["model_name"]
            )

            issue_data["ai_explanation"] = (
                ai_result["explanation"]
            )

        except Exception:
            print(
                "AI prediction unavailable. "
                "Submitting complaint without AI prediction."
            )

        response = (
            db.table("issues")
            .insert(issue_data)
            .select(ISSUE_RESPONSE_FIELDS)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=500,
                detail="Complaint could not be saved."
            )

        return {
            "success": True,
            "message": "Complaint submitted successfully!",
            "issue": response.data[0]
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Issue creation error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to create complaint. Please try again."
        ) from error


# ADMIN-ONLY AI DEPARTMENT RECOMMENDATION
@router.post("/admin/issues/recommend-department")
async def recommend_issue_department(
    request: DepartmentRecommendationRequest,
    db: Client = Depends(get_user_database),
    profile=Depends(require_admin)
):
    try:
        response = (
            db.table("issues")
            .select(
                "id, title, description, category, "
                "ai_predicted_category"
            )
            .eq("id", str(request.issue_id))
            .limit(1)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Complaint not found."
            )

        issue = response.data[0]

        category = (
            issue.get("ai_predicted_category")
            or issue.get("category")
        )

        if not category:
            raise HTTPException(
                status_code=400,
                detail="Complaint category is unavailable."
            )

        result = await recommend_department_with_ai(
            category=category,
            title=issue["title"],
            description=issue["description"]
        )

        recommendation = result.get(
            "department_recommendation"
        )

        if not recommendation:
            raise HTTPException(
                status_code=503,
                detail="AI department recommendation was unavailable."
            )

        return {
            "success": True,
            "message": "Department recommendation generated successfully.",
            "issue_id": str(request.issue_id),
            "category_used": category,
            "recommendation": recommendation,
            "assignment_updated": False,
            "admin": profile["full_name"]
        }

    except HTTPException:
        raise

    except Exception as error:
        print(
            "Department recommendation error:",
            repr(error)
        )

        raise HTTPException(
            status_code=503,
            detail="Unable to generate department recommendation."
        ) from error


# GET ALL ACCESSIBLE COMPLAINTS
@router.get("/issues")
async def get_issues(
    db: Client = Depends(get_user_database)
):
    try:
        response = (
            db.table("issues")
            .select(ISSUE_RESPONSE_FIELDS)
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "success": True,
            "message": "Issues retrieved successfully!",
            "total": len(response.data),
            "issues": response.data
        }

    except Exception as error:
        print("Issue retrieval error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve issues."
        ) from error


# GET COMPLAINT BY ID
@router.get("/issues/{issue_id}")
async def get_issue_by_id(
    issue_id: UUID,
    db: Client = Depends(get_user_database)
):
    try:
        response = (
            db.table("issues")
            .select(
                "id, title, description, category, severity, "
                "status, address, latitude, longitude, "
                "created_at, updated_at, department_id, "
                "ai_predicted_category, ai_confidence, "
                "ai_model_name, ai_explanation"
            )
            .eq("id", str(issue_id))
            .limit(1)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Complaint not found or you do not have permission to access it."
            )

        return {
            "success": True,
            "message": "Complaint retrieved successfully!",
            "issue": response.data[0]
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Issue retrieval error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve complaint."
        ) from error


# GET CURRENT USER PROFILE
@router.get("/auth/me")
async def get_my_profile(
    profile=Depends(get_current_profile)
):
    return {
        "success": True,
        "message": "User profile retrieved successfully!",
        "profile": profile
    }


# TEST ADMIN AUTHORIZATION
@router.get("/admin/test")
async def test_admin_access(
    profile=Depends(require_admin)
):
    return {
        "success": True,
        "message": "Admin authorization successful!",
        "admin": profile["full_name"],
        "role": profile["role"]
    }


# TEST DEPARTMENT AUTHORIZATION
@router.get("/department/test")
async def test_department_access(
    profile=Depends(require_department)
):
    return {
        "success": True,
        "message": "Department authorization successful!",
        "employee": profile["full_name"],
        "role": profile["role"],
        "department_id": profile["department_id"]
    }


# ADD ADMIN REMARK
@router.post("/admin/issues/remark")
async def add_admin_remark(
    request: AdminRemarkCreate,
    db: Client = Depends(get_user_database),
    profile=Depends(require_admin)
):
    try:
        db.rpc(
            "add_admin_complaint_note",
            {
                "p_issue_id": str(request.issue_id),
                "p_note": request.note.strip()
            }
        ).execute()

        return {
            "success": True,
            "message": "Administrator remark added successfully!",
            "admin": profile["full_name"],
            "issue_id": str(request.issue_id)
        }

    except Exception as error:
        print("Admin remark error:", repr(error))

        raise HTTPException(
            status_code=400,
            detail="Unable to add administrator remark."
        ) from error


# ADMIN-ONLY COMPLAINT STATUS UPDATE
@router.patch("/admin/issues/status")
async def update_admin_complaint_status(
    request: AdminStatusUpdate,
    db: Client = Depends(get_user_database),
    profile=Depends(require_admin)
):
    try:
        response = (
            db.table("issues")
            .update({
                "status": request.new_status,
                "updated_at": datetime.now(timezone.utc).isoformat()
            })
            .eq("id", str(request.issue_id))
            .select("id, status")
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Complaint not found."
            )

        return {
            "success": True,
            "message": "Complaint status updated successfully!",
            "admin": profile["full_name"],
            "issue_id": str(request.issue_id),
            "new_status": response.data[0]["status"]
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Admin status update error:", repr(error))

        raise HTTPException(
            status_code=400,
            detail="Unable to update complaint status."
        ) from error


# DEPARTMENT-ONLY COMPLAINT STATUS UPDATE
@router.patch("/department/issues/status")
async def update_department_status(
    request: DepartmentStatusUpdate,
    db: Client = Depends(get_user_database),
    profile=Depends(require_department)
):
    try:
        db.rpc(
            "update_department_issue_status",
            {
                "p_issue_id": str(request.issue_id),
                "p_new_status": request.new_status,
                "p_note": request.note.strip() if request.note else None
            }
        ).execute()

        return {
            "success": True,
            "message": "Complaint status updated successfully!",
            "employee": profile["full_name"],
            "department_id": profile["department_id"],
            "issue_id": str(request.issue_id),
            "new_status": request.new_status
        }

    except Exception as error:
        print("Department status update error:", repr(error))

        raise HTTPException(
            status_code=400,
            detail="Unable to update complaint status."
        ) from error