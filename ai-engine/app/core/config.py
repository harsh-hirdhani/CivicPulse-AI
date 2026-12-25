import os
from pathlib import Path

from dotenv import load_dotenv


# PROJECT DIRECTORIES
BASE_DIR = Path(__file__).resolve().parents[2]

DATASET_DIR = BASE_DIR / "datasets"

MODEL_DIR = BASE_DIR / "app" / "models"


# LOAD ENVIRONMENT VARIABLES
ENV_FILE = BASE_DIR / ".env"

load_dotenv(ENV_FILE)


# APPLICATION SETTINGS
PROJECT_NAME = "CivicPulse AI"
AI_ENGINE_VERSION = "1.0.0"

DEBUG = os.getenv("AI_DEBUG", "False").lower() == "true"


# COMPLAINT CLASSIFICATION SETTINGS
SUPPORTED_CATEGORIES = [
    "Road Damage",
    "Garbage",
    "Water Leakage",
    "Broken Streetlight",
    "Drainage",
    "Public Infrastructure",
    "Electricity",
    "Other"
]


# CLASSIFICATION SETTINGS
CLASSIFICATION_CONFIDENCE_THRESHOLD = 0.60

MAX_TEXT_LENGTH = 2000


# AI MODEL SETTINGS
MODEL_NAME = "CivicPulse Complaint Classifier"

MODEL_TYPE = "Machine Learning"

MODEL_VERSION = "1.0.0"


# DISPLAY CONFIGURATION
print(f"{PROJECT_NAME} AI Engine Configuration Loaded")