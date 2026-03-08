from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .db import connect_to_mongo, close_mongo_connection
from .routes import router


app = FastAPI(title="MyHeart Lab Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
  await connect_to_mongo()


@app.on_event("shutdown")
async def shutdown_event():
  await close_mongo_connection()


@app.get("/health")
async def health():
  return {"status": "UP"}


app.include_router(router)

