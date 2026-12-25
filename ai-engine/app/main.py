import logging

from fastapi import (
    FastAPI,
    HTTPException,
    UploadFile,
    File,
    Form,
)
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool

from app.core.config import (
    PROJECT_NAME,
    AI_ENGINE_VERSION,
)

from app.schemas.classification import (
    ComplaintClassificationRequest,
)

from app.services.classification_service import (
    ComplaintClassifier,
)

from app.services.image_recognition_service import (
    recognize_civic_image,
)

from app.services.combined_analysis_service import (
    analyze_complaint,
)

from app.services.severity_service import (
    assess_severity,
)

from app.services.duplicate_detection_service import (
    detect_duplicate,
)
from app.services.department_recommendation_service import (
    recommend_department,
)


# ==========================================
# LOGGING CONFIGURATION
# ==========================================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s"
)

logger = logging.getLogger("civicpulse.ai")


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="CivicPulse AI Engine",
    description="AI-powered civic complaint classification and image recognition.",
    version=AI_ENGINE_VERSION
)


# ==========================================
# LOAD SAVED AI MODEL
# ==========================================

classifier = ComplaintClassifier()

try:
    model_result = classifier.load_model()

    logger.info(
        "AI model loaded successfully. Training records: %s",
        model_result["training_records"]
    )

except Exception:
    logger.exception("AI model loading failed.")
    raise


# ==========================================
# REQUEST SCHEMAS
# ==========================================
class DepartmentRecommendationRequest(BaseModel):
    category: str = Field(min_length=2, max_length=100)
    title: str = Field(min_length=5, max_length=150)
    description: str = Field(min_length=10, max_length=2000)

class SeverityRequest(BaseModel):
    title: str = Field(min_length=5, max_length=150)
    description: str = Field(min_length=10, max_length=2000)


class ExistingComplaint(BaseModel):
    id: str
    title: str
    description: str


class DuplicateDetectionRequest(BaseModel):
    title: str = Field(min_length=5, max_length=150)
    description: str = Field(min_length=10, max_length=2000)

    existing_complaints: list[ExistingComplaint] = Field(
        default_factory=list
    )


# ==========================================
# ROOT ENDPOINT
# ==========================================

@app.get("/")
async def root():

    return {
        "success": True,
        "project": PROJECT_NAME,
        "service": "CivicPulse AI Engine",
        "message": "AI Engine is running!"
    }


# ==========================================
# HEALTH ENDPOINT
# ==========================================

@app.get("/health")
async def health_check():

    return {
        "success": True,
        "status": "healthy",
        "model_loaded": classifier.is_trained,
        "image_recognition": "Moondream",
        "service": "CivicPulse AI Engine"
    }


# ==========================================
# TEXT-BASED COMPLAINT CLASSIFICATION
# ==========================================

@app.post("/classify")
async def classify_complaint(
    complaint: ComplaintClassificationRequest
):

    try:

        result = classifier.classify(
            title=complaint.title.strip(),
            description=complaint.description.strip()
        )

        logger.info(
            "Complaint classified | Category: %s | Confidence: %s",
            result["category"],
            result["confidence"]
        )

        return result

    except Exception:

        logger.exception(
            "Complaint classification failed."
        )

        raise HTTPException(
            status_code=500,
            detail="AI complaint classification failed."
        )


# ==========================================
# IMAGE RECOGNITION
# ==========================================

@app.post("/recognize-image")
async def recognize_image(
    image: UploadFile = File(...)
):

    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

    if image.content_type not in allowed_types:

        raise HTTPException(
            status_code=400,
            detail="Only JPEG, PNG and WebP images are supported."
        )

    try:

        image_bytes = await image.read()

        if not image_bytes:

            raise HTTPException(
                status_code=400,
                detail="Uploaded image is empty."
            )

        if len(image_bytes) > 5 * 1024 * 1024:

            raise HTTPException(
                status_code=413,
                detail="Image size cannot exceed 5 MB."
            )

        logger.info(
            "Starting Moondream image recognition..."
        )

        result = await run_in_threadpool(
            recognize_civic_image,
            image_bytes
        )

        logger.info(
            "Image recognition completed | Filename: %s",
            image.filename
        )

        return {
            "success": True,
            "message": "Image recognition completed successfully.",
            "filename": image.filename,
            "image_analysis": result
        }

    except HTTPException:
        raise

    except Exception:

        logger.exception(
            "Image recognition endpoint failed."
        )

        raise HTTPException(
            status_code=503,
            detail="Image recognition service is unavailable."
        )


# ==========================================
# COMBINED TEXT AND IMAGE ANALYSIS
# ==========================================

@app.post("/analyze-complaint")
async def analyze_complaint_endpoint(
    title: str = Form(..., min_length=5, max_length=150),
    description: str = Form(..., min_length=10, max_length=2000),
    image: UploadFile = File(...)
):

    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

    if image.content_type not in allowed_types:

        raise HTTPException(
            status_code=400,
            detail="Only JPEG, PNG and WebP images are supported."
        )

    try:

        image_bytes = await image.read()

        if not image_bytes:

            raise HTTPException(
                status_code=400,
                detail="Uploaded image is empty."
            )

        if len(image_bytes) > 5 * 1024 * 1024:

            raise HTTPException(
                status_code=413,
                detail="Image size cannot exceed 5 MB."
            )

        logger.info(
            "Starting combined complaint analysis..."
        )

        result = await run_in_threadpool(
            analyze_complaint,
            classifier,
            title.strip(),
            description.strip(),
            image_bytes
        )

        return {
            "success": True,
            "message": "Combined AI analysis completed successfully.",
            "analysis": result
        }

    except HTTPException:
        raise

    except Exception:

        logger.exception(
            "Combined complaint analysis failed."
        )

        raise HTTPException(
            status_code=503,
            detail="Combined AI analysis is currently unavailable."
        )


# ==========================================
# SEVERITY ASSESSMENT
# ==========================================

@app.post("/assess-severity")
async def assess_complaint_severity(
    request: SeverityRequest
):

    try:

        result = assess_severity(
            title=request.title,
            description=request.description
        )

        return {
            "success": True,
            "message": "Complaint severity assessment completed successfully.",
            "severity_analysis": result
        }

    except Exception:

        logger.exception(
            "Severity assessment failed."
        )

        raise HTTPException(
            status_code=500,
            detail="Severity assessment failed."
        )


# ==========================================
# DUPLICATE COMPLAINT DETECTION
# ==========================================

@app.post("/detect-duplicates")
async def detect_complaint_duplicates(
    request: DuplicateDetectionRequest
):

    try:

        existing_complaints = [
            complaint.model_dump()
            for complaint in request.existing_complaints
        ]

        result = detect_duplicate(
            new_title=request.title,
            new_description=request.description,
            existing_complaints=existing_complaints
        )

        logger.info(
            "Duplicate detection completed | Matches: %s",
            result["total_matches"]
        )

        return {
            "success": True,
            "message": "Duplicate detection completed successfully.",
            "duplicate_analysis": result
        }

    except Exception:

        logger.exception(
            "Duplicate detection failed."
        )

        raise HTTPException(
            status_code=500,
            detail="Duplicate detection failed."
        )
        # ==========================================
# AI DEPARTMENT RECOMMENDATION
# ==========================================

@app.post("/recommend-department")
async def recommend_complaint_department(
    request: DepartmentRecommendationRequest
):

    try:

        result = recommend_department(
            category=request.category,
            title=request.title.strip(),
            description=request.description.strip()
        )

        if not result["success"]:
            raise HTTPException(
                status_code=400,
                detail=result["message"]
            )

        logger.info(
            "Department recommendation completed | Department: %s",
            result["recommended_department"]["department_name"]
        )

        return {
            "success": True,
            "message": "Department recommendation completed successfully.",
            "department_recommendation": result
        }

    except HTTPException:
        raise

    except Exception:

        logger.exception(
            "Department recommendation failed."
        )

        raise HTTPException(
            status_code=500,
            detail="Department recommendation failed."
        )
