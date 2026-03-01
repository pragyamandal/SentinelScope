from fastapi import FastAPI
from database.database import engine, Base
from api.routes import router

# Create database tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SentinelScope Backend")

app.include_router(router)

@app.get("/health")
def health_check():
    return {"status": "SentinelScope backend running"}

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)