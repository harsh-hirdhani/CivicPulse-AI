from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field, field_validator


class AdminRemarkCreate(BaseModel):
    issue_id: UUID

    note: str = Field(
        min_length=1,
        max_length=1000,
        description="Remark added by administrator"
    )

    @field_validator("note", mode="before")
    @classmethod
    def clean_note(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value


class AdminStatusUpdate(BaseModel):
    issue_id: UUID

    new_status: Literal[
        "pending",
        "verified",
        "in_progress",
        "resolved",
        "rejected"
    ]

    note: str | None = Field(
        default=None,
        max_length=1000,
        description="Optional administrator status update note"
    )

    @field_validator("note", mode="before")
    @classmethod
    def clean_note(cls, value):
        if isinstance(value, str):
            value = value.strip()
            return value or None
        return value


class DepartmentStatusUpdate(BaseModel):
    issue_id: UUID

    new_status: Literal[
        "in_progress",
        "resolved"
    ]

    note: str | None = Field(
        default=None,
        max_length=1000,
        description="Optional department update note"
    )

    @field_validator("note", mode="before")
    @classmethod
    def clean_note(cls, value):
        if isinstance(value, str):
            value = value.strip()
            return value or None
        return value