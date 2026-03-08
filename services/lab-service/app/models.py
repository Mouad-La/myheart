from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class LabReportCreate(BaseModel):
    patient_id: int
    doctor_id: int
    description: str


class LabReport(BaseModel):
    id: str = Field(alias="_id")
    patient_id: int
    doctor_id: int
    description: str
    file_path: Optional[str] = None
    created_at: datetime

    class Config:
        populate_by_name = True


class TestResultCreate(BaseModel):
    report_id: str
    test_name: str
    result: str
    unit: Optional[str] = None
    reference_range: Optional[str] = None


class TestResult(BaseModel):
    id: str = Field(alias="_id")
    report_id: str
    test_name: str
    result: str
    unit: Optional[str] = None
    reference_range: Optional[str] = None
    created_at: datetime

    class Config:
        populate_by_name = True

