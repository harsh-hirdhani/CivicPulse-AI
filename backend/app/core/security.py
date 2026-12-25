
import logging

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from supabase import Client

from app.core.supabase import supabase
from app.core.database import get_authenticated_supabase

logger = logging.getLogger(__name__)

security = HTTPBearer()


# VERIFY CURRENT USER
async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        response = supabase.auth.get_user(token)

        if not response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token."
            )

        return response.user

    except HTTPException:
        raise

    except Exception:
        logger.exception("Supabase user verification failed")

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication failed."
        )


# INITIALIZE AUTHENTICATED DATABASE
async def get_user_database(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> Client:

    token = credentials.credentials

    try:
        response = supabase.auth.get_user(token)

        if not response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token."
            )

        return get_authenticated_supabase(token)

    except HTTPException:
        raise

    except Exception:
        logger.exception(
            "Authenticated Supabase database initialization failed"
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unable to initialize authenticated database."
        )


# GET CURRENT USER PROFILE AND ROLE
async def get_current_profile(
    db: Client = Depends(get_user_database),
    user=Depends(get_current_user)
):
    try:
        response = (
            db.table("profiles")
            .select("id, full_name, role, department_id")
            .eq("id", str(user.id))
            .limit(1)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User profile not found."
            )

        return response.data[0]

    except HTTPException:
        raise

    except Exception:
        logger.exception("User profile retrieval failed")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to retrieve user profile."
        )


# ADMIN-ONLY AUTHORIZATION
async def require_admin(
    profile=Depends(get_current_profile)
):
    if profile["role"] != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required."
        )

    return profile


# DEPARTMENT-ONLY AUTHORIZATION
async def require_department(
    profile=Depends(get_current_profile)
):
    if profile["role"] != "department":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Department access required."
        )

    if not profile.get("department_id"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No department is assigned to this account."
        )

    return profile
