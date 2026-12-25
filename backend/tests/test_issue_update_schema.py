
import pytest
from uuid import uuid4
from pydantic import ValidationError

from app.schemas.issue_update import (
    AdminRemarkCreate,
    AdminStatusUpdate,
    DepartmentStatusUpdate
)


VALID_ID = str(uuid4())


def test_valid_admin_remark():
    data = {
        "issue_id": VALID_ID,
        "note": "Complaint verified."
    }
    result = AdminRemarkCreate(**data)
    assert result.note == "Complaint verified."


def test_admin_remark_removes_whitespace():
    result = AdminRemarkCreate(
        issue_id=VALID_ID,
        note="  Verified  "
    )
    assert result.note == "Verified"


def test_admin_remark_rejects_empty_note():
    with pytest.raises(ValidationError):
        AdminRemarkCreate(issue_id=VALID_ID, note="   ")


def test_admin_remark_rejects_invalid_uuid():
    with pytest.raises(ValidationError):
        AdminRemarkCreate(
            issue_id="invalid-id",
            note="Verified"
        )


@pytest.mark.parametrize(
    "status",
    ["pending", "verified", "in_progress", "resolved", "rejected"]
)
def test_valid_admin_statuses(status):
    result = AdminStatusUpdate(
        issue_id=VALID_ID,
        new_status=status
    )
    assert result.new_status == status


def test_invalid_admin_status():
    with pytest.raises(ValidationError):
        AdminStatusUpdate(
            issue_id=VALID_ID,
            new_status="completed"
        )


def test_admin_empty_note_becomes_none():
    result = AdminStatusUpdate(
        issue_id=VALID_ID,
        new_status="verified",
        note="   "
    )
    assert result.note is None


@pytest.mark.parametrize(
    "status",
    ["in_progress", "resolved"]
)
def test_valid_department_statuses(status):
    result = DepartmentStatusUpdate(
        issue_id=VALID_ID,
        new_status=status
    )
    assert result.new_status == status


def test_department_cannot_set_pending():
    with pytest.raises(ValidationError):
        DepartmentStatusUpdate(
            issue_id=VALID_ID,
            new_status="pending"
        )


def test_department_empty_note_becomes_none():
    result = DepartmentStatusUpdate(
        issue_id=VALID_ID,
        new_status="resolved",
        note="   "
    )
    assert result.note is None


def test_department_note_max_length():
    with pytest.raises(ValidationError):
        DepartmentStatusUpdate(
            issue_id=VALID_ID,
            new_status="resolved",
            note="A" * 1001
        )
