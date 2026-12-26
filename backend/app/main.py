
import logging
import os

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.routes import router as api_router


# LOGGING CONFIGURATION
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    force=True
)

logger = logging.getLogger("civicpulse")
logger.setLevel(logging.INFO)

logger.propagate = False

if not logger.handlers:
    console_handler = logging.StreamHandler()
    console_handler.setLevel(logging.INFO)

    formatter = logging.Formatter(
        "%(asctime)s | %(levelname)s | %(name)s | %(message)s"
    )

    console_handler.setFormatter(formatter)
    logger.addHandler(console_handler)


# FASTAPI APPLICATION
app = FastAPI(
    title="CivicPulse AI Backend",
    description="Backend API for the CivicPulse AI civic issue management platform.",
    version="1.0.0"
)


# FRONTEND COMMUNICATION SETTINGS

FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "https://civic-pulse-ai-sooty.vercel.app"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        FRONTEND_URL
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# CUSTOM HTTP EXCEPTION HANDLER
@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(
    request: Request,
    exc: StarletteHTTPException
):
    logger.warning(
        "HTTP error | Path: %s | Status: %s | Detail: %s",
        request.url.path,
        exc.status_code,
        exc.detail
    )

    error_codes = {
        400: "BAD_REQUEST",
        401: "UNAUTHORIZED",
        403: "FORBIDDEN",
        404: "NOT_FOUND",
        405: "METHOD_NOT_ALLOWED",
        422: "VALIDATION_ERROR",
        429: "TOO_MANY_REQUESTS",
        500: "INTERNAL_SERVER_ERROR"
    }

    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "message": str(exc.detail),
            "error_code": error_codes.get(
                exc.status_code,
                "HTTP_ERROR"
            )
        },
        headers=exc.headers
    )


# REQUEST VALIDATION ERROR HANDLER
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError
):
    logger.warning(
        "Validation error | Path: %s | Errors: %s",
        request.url.path,
        exc.errors()
    )

    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "message": "Request validation failed.",
            "error_code": "VALIDATION_ERROR",
            "details": [
                {
                    "field": ".".join(
                        str(part) for part in error["loc"]
                    ),
                    "message": error["msg"]
                }
                for error in exc.errors()
            ]
        }
    )


# GLOBAL UNEXPECTED ERROR HANDLER
@app.exception_handler(Exception)
async def global_exception_handler(
    request: Request,
    exc: Exception
):
    logger.exception(
        "Unexpected server error | Path: %s",
        request.url.path
    )

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "message": "An unexpected server error occurred.",
            "error_code": "INTERNAL_SERVER_ERROR"
        }
    )


# REGISTER API ROUTES
app.include_router(
    api_router,
    prefix="/api/v1",
    tags=["CivicPulse API"]
)


# ROOT ENDPOINT
@app.get("/")
async def root():
    return {
        "success": True,
        "project": "CivicPulse AI",
        "message": "CivicPulse AI Backend is running!"
    }


# HEALTH CHECK ENDPOINT
@app.get("/health")
async def health_check():
    return {
        "success": True,
        "status": "healthy",
        "service": "CivicPulse AI Backend"
    }
