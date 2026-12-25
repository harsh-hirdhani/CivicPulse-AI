from typing import Literal
from pydantic import BaseModel, Field, field_validator, model_validator


IssueCategory = Literal[
    "Road Damage",
    "Garbage",
    "Water Leakage",
    "Broken Streetlight",
    "Drainage",
    "Public Infrastructure",
    "Electricity",
    "Other"
]


class IssueCreate(BaseModel):
    title: str = Field(
        min_length=5,
        max_length=150,
        description="Title of the civic complaint"
    )

    description: str = Field(
        min_length=10,
        max_length=2000,
        description="Detailed description of the civic complaint"
    )

    category: IssueCategory

    address: str | None = Field(
        default=None,
        max_length=500
    )

    latitude: float | None = Field(
        default=None,
        ge=-90,
        le=90
    )

    longitude: float | None = Field(
        default=None,
        ge=-180,
        le=180
    )

    @field_validator("title", "description", mode="before")
    @classmethod
    def strip_text(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("address", mode="before")
    @classmethod
    def clean_address(cls, value):
        if isinstance(value, str):
            value = value.strip()
            return value or None
        return value

    @model_validator(mode="after")
    def validate_coordinates(self):
        if (self.latitude is None) != (self.longitude is None):
            raise ValueError(
                "Latitude and longitude must be provided together"
            )
        return self


class IssueResponse(BaseModel):
    success: bool
    message: str
    issue: dict | None = None