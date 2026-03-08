from functools import lru_cache
from pydantic import BaseSettings


class Settings(BaseSettings):
    app_name: str = "lab-service"
    mongo_url: str = "mongodb://lab-mongo:27017"
    mongo_db: str = "myheart_lab"

    class Config:
        env_prefix = "LAB_"


@lru_cache
def get_settings() -> Settings:
    return Settings()

