from motor.motor_asyncio import AsyncIOMotorClient
from .config import get_settings


class Database:
    client: AsyncIOMotorClient | None = None


db = Database()


async def connect_to_mongo():
    settings = get_settings()
    db.client = AsyncIOMotorClient(settings.mongo_url)
    database = db.client[settings.mongo_db]
    # Create indexes
    await database["lab_reports"].create_index("patient_id")
    await database["test_results"].create_index("report_id")


async def close_mongo_connection():
    if db.client:
        db.client.close()


def get_database():
    settings = get_settings()
    if not db.client:
        raise RuntimeError("Mongo client is not initialized")
    return db.client[settings.mongo_db]

