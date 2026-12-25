
import sys
from pathlib import Path

# Main project directory
PROJECT_ROOT = Path(__file__).resolve().parents[2]

# AI Engine directory
AI_ENGINE_ROOT = Path(__file__).resolve().parents[1]

sys.path.insert(0, str(AI_ENGINE_ROOT))

from app.services.image_recognition_service import (
    recognize_civic_image
)

# Sample image location
IMAGE_PATH = (
    PROJECT_ROOT
    / "tests"
    / "sample-images"
    / "images.jpg"
)


def main():

    print("\n===================================")
    print(" CIVICPULSE AI IMAGE RECOGNITION")
    print("===================================")

    if not IMAGE_PATH.exists():
        print("ERROR: Sample image not found.")
        return

    image_bytes = IMAGE_PATH.read_bytes()

    print("\nImage:", IMAGE_PATH.name)
    print("Size:", len(image_bytes), "bytes")

    print("\nAnalyzing image with Moondream...")
    print("Please wait...\n")

    result = recognize_civic_image(image_bytes)

    print("========== RECOGNITION RESULT ==========")
    print("Success:", result["success"])
    print("Model:", result["model_name"])
    print("Engine:", result["recognition_engine"])

    print("\nAI DESCRIPTION:")
    print(result["description"])

    print("\nIMAGE RECOGNITION TEST COMPLETED!")
    print("========================================")


if __name__ == "__main__":
    main()
