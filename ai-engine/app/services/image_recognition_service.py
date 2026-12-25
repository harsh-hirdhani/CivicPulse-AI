import json
import logging
import base64

from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError


logger = logging.getLogger("civicpulse.image_recognition")


OLLAMA_API_URL = "http://localhost:11434/api/generate"
IMAGE_MODEL = "moondream"


def recognize_civic_image(image_bytes: bytes) -> dict:

    if not image_bytes:
        raise ValueError("Image file is empty.")

    encoded_image = base64.b64encode(
        image_bytes
    ).decode("utf-8")

    prompt = """
You are CivicPulse AI, an expert civic infrastructure
image analysis assistant.

Analyze the uploaded photograph carefully.

STRICT CLASSIFICATION RULES:

1. Describe only objects and damage that are visibly present.

2. A pothole containing standing water must be classified
   as ROAD DAMAGE.

3. Standing water inside a pothole is NOT proof of
   water leakage.

4. A puddle on a road is NOT automatically a drainage problem.

5. Classify WATER LEAKAGE only when there is visible evidence
   of a leaking water source, such as:
   - A visibly damaged water pipe.
   - Water flowing from a broken pipe.
   - A clearly visible leaking connection.

6. Classify DRAINAGE only when there is visible evidence
   such as:
   - A blocked drain.
   - A damaged drainage channel.
   - An overflowing sewer.
   - A visibly blocked drainage opening.

7. Classify ROAD DAMAGE when potholes, road cracks,
   damaged asphalt or sinkholes are visible.

8. Do not invent pipes, drains, streetlights or other
   objects that cannot be seen.

9. Multiple descriptions of the same physical problem
   must not be treated as multiple separate issues.

10. If the cause of standing water cannot be determined,
    explicitly state that the cause is unknown.

IMPORTANT EXAMPLES:

Example 1:
Image shows a pothole containing rainwater.
Correct interpretation:
Road Damage - water-filled pothole.
Do NOT classify as Water Leakage.

Example 2:
Image shows water flowing from a visibly broken pipe.
Correct interpretation:
Water Leakage.

Example 3:
Image shows a blocked drainage opening with overflowing water.
Correct interpretation:
Drainage.

OUTPUT FORMAT:

Visible Objects:
Describe the main objects.

Visible Damage:
Describe the visible damage.

Water Evidence:
Describe whether water is present.
Explain whether a leaking source is actually visible.

Civic Issues:
List separately identifiable civic issues.

Uncertainty:
Mention anything that cannot be confirmed visually.

Keep the description factual and concise.
Never assume a cause without visible evidence.
"""

    payload = {
        "model": IMAGE_MODEL,
        "prompt": prompt,
        "images": [encoded_image],
        "stream": False
    }

    request = Request(
        OLLAMA_API_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json"
        },
        method="POST"
    )

    try:

        with urlopen(request, timeout=120) as response:

            result = json.loads(
                response.read().decode("utf-8")
            )

        description = result.get(
            "response",
            ""
        ).strip()

        if not description:
            raise ValueError(
                "Image recognition returned an empty response."
            )

        logger.info(
            "Image recognition completed successfully."
        )

        return {
            "success": True,
            "description": description,
            "model_name": IMAGE_MODEL,
            "recognition_engine": "Ollama Local Vision AI"
        }

    except HTTPError:
        logger.exception(
            "Ollama returned an HTTP error."
        )
        raise

    except URLError:
        logger.exception(
            "Unable to connect to local Ollama service."
        )
        raise

    except Exception:
        logger.exception(
            "Image recognition failed."
        )
        raise
