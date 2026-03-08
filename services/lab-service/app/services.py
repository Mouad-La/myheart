from datetime import datetime
from pathlib import Path
from typing import List

from fastapi import UploadFile
from bson import ObjectId

from .db import get_database
from .models import LabReportCreate, LabReport, TestResultCreate, TestResult


UPLOAD_DIR = Path("/data/lab_uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


async def create_lab_report(data: LabReportCreate, file: UploadFile | None) -> LabReport:
    db = get_database()
    doc = {
        "patient_id": data.patient_id,
        "doctor_id": data.doctor_id,
        "description": data.description,
        "file_path": None,
        "created_at": datetime.utcnow(),
    }
    result = await db["lab_reports"].insert_one(doc)

    if file:
        file_ext = Path(file.filename).suffix
        file_path = UPLOAD_DIR / f"{result.inserted_id}{file_ext}"
        with file_path.open("wb") as f:
            contents = await file.read()
            f.write(contents)
        await db["lab_reports"].update_one(
            {"_id": result.inserted_id},
            {"$set": {"file_path": str(file_path)}},
        )
        doc["file_path"] = str(file_path)

    doc["_id"] = str(result.inserted_id)
    return LabReport(**doc)


async def list_lab_reports() -> List[LabReport]:
    db = get_database()
    cursor = db["lab_reports"].find().sort("created_at", -1)
    reports = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        reports.append(LabReport(**doc))
    return reports


async def get_lab_report(report_id: str) -> LabReport | None:
    db = get_database()
    doc = await db["lab_reports"].find_one({"_id": ObjectId(report_id)})
    if not doc:
        return None
    doc["_id"] = str(doc["_id"])
    return LabReport(**doc)


async def create_test_result(data: TestResultCreate) -> TestResult:
    db = get_database()
    doc = {
        "report_id": data.report_id,
        "test_name": data.test_name,
        "result": data.result,
        "unit": data.unit,
        "reference_range": data.reference_range,
        "created_at": datetime.utcnow(),
    }
    result = await db["test_results"].insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return TestResult(**doc)


async def list_test_results(report_id: str | None = None) -> List[TestResult]:
    db = get_database()
    query = {}
    if report_id:
        query["report_id"] = report_id
    cursor = db["test_results"].find(query).sort("created_at", -1)
    results = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        results.append(TestResult(**doc))
    return results

