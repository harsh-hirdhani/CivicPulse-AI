from pydantic import BaseModel, Field


class AIClassificationRequest(BaseModel):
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