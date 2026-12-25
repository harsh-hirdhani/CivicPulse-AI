
from app.schemas.issue import IssueCreate


def prepare_issue(issue: IssueCreate) -> dict:
    """
    Prepare validated issue information for further processing.
    """

    issue_data = issue.model_dump()

    return {
        "title": issue_data["title"].strip(),
        "description": issue_data["description"].strip(),
        "category": issue_data["category"],
        "address": issue_data["address"],
        "latitude": issue_data["latitude"],
        "longitude": issue_data["longitude"],
    }
