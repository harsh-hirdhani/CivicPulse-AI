import os
import logging

import httpx

from dotenv import load_dotenv
from pathlib import Path

from fastapi import HTTPException


# ==========================================
# LOAD BACKEND ENVIRONMENT VARIABLES
# ==========================================

BASE_DIR = Path(__file__).resolve().parents[2]

load_dotenv(BASE_DIR / ".env")


# ==========================================
# CONFIGURATION
# ==========================================

AI_ENGINE_URL = os.getenv(
    "AI_ENGINE_URL",
    "http://127.0.0.1:8002"
)

logger = logging.getLogger("civicpulse.ai_client")


# ==========================================
# AI COMPLAINT CLASSIFICATION
# ==========================================

async def classify_complaint_with_ai(
    title: str,
    description: str
):

    payload = {
        "title": title,
        "description": description
    }

    try:

        async with httpx.AsyncClient(
            timeout=15.0
        ) as client:

            response = await client.post(
                f"{AI_ENGINE_URL}/classify",
                json=payload
            )

            response.raise_for_status()

            result = response.json()

            logger.info(
                "AI classification successful | Category: %s",
                result.get("category")
            )

            return result

    except httpx.TimeoutException:

        logger.error("AI Engine request timed out.")

        raise HTTPException(
            status_code=503,
            detail="AI Engine request timed out."
        )

    except httpx.HTTPStatusError:

        logger.exception(
            "AI Engine returned an unsuccessful response."
        )

        raise HTTPException(
            status_code=503,
            detail="AI Engine could not process the complaint."
        )

    except httpx.RequestError:

        logger.exception(
            "Unable to connect to AI Engine."
        )

        raise HTTPException(
            status_code=503,
            detail="AI Engine is currently unavailable."
        )


# ==========================================
# AI DEPARTMENT RECOMMENDATION
# ==========================================

async def recommend_department_with_ai(
    category: str,
    title: str,
    description: str
):

    payload = {
        "category": category,
        "title": title,
        "description": description
    }

    try:

        async with httpx.AsyncClient(
            timeout=15.0
        ) as client:

            response = await client.post(
                f"{AI_ENGINE_URL}/recommend-department",
                json=payload
            )

            response.raise_for_status()

            result = response.json()

            recommendation = result.get(
                "department_recommendation",
                {}
            )

            logger.info(
                "AI department recommendation successful | "
                "Category: %s | Department: %s",
                category,
                recommendation.get(
                    "recommended_department", {}
                ).get("department_name")
            )

            return result

    except httpx.TimeoutException:

        logger.error(
            "AI department recommendation timed out."
        )

        raise HTTPException(
            status_code=503,
            detail="AI department recommendation timed out."
        )

    except httpx.HTTPStatusError:

        logger.exception(
            "AI Engine department recommendation failed."
        )

        raise HTTPException(
            status_code=503,
            detail="AI Engine could not recommend a department."
        )

    except httpx.RequestError:

        logger.exception(
            "Unable to connect to AI Engine for department recommendation."
        )

        raise HTTPException(
            status_code=503,
            detail="AI Engine is currently unavailable."
        )