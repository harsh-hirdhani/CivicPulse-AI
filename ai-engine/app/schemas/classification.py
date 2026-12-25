from typing import Literal

from pydantic import BaseModel, Field


ComplaintCategory = Literal[
    "Road Damage",
    "Garbage",
    "Water Leakage",
    "Broken Streetlight",
    "Drainage",
    "Public Infrastructure",
    "Electricity",
    "Other"
]


class ComplaintClassificationRequest(BaseModel):

    title: str = Field(
        min_length=5,
        max_length=150
    )

    description: str = Field(
        min_length=10,
        max_length=2000
    )


class ComplaintClassificationResponse(BaseModel):

    success: bool

    category: ComplaintCategory

    confidence: float = Field(
        ge=0.0,
        le=1.0
    )

    explanation: str

    model_name: str