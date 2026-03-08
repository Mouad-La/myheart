from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from typing import List, Optional

from .models import LabReport, LabReportCreate, TestResult, TestResultCreate
from . import services


router = APIRouter()


@router.post("/labs/reports", response_model=LabReport)
async def create_report(
    payload: LabReportCreate,
    file: UploadFile | None = File(default=None),
):
    return await services.create_lab_report(payload, file)


@router.get("/labs/reports", response_model=List[LabReport])
async def list_reports():
    return await services.list_lab_reports()


@router.get("/labs/reports/{report_id}", response_model=LabReport)
async def get_report(report_id: str):
    report = await services.get_lab_report(report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Lab report not found")
    return report


@router.post("/labs/test-results", response_model=TestResult)
async def create_result(payload: TestResultCreate):
    return await services.create_test_result(payload)


@router.get("/labs/test-results", response_model=List[TestResult])
async def list_results(report_id: Optional[str] = None):
    return await services.list_test_results(report_id)

