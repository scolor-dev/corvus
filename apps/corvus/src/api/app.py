from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routers import router
from db.database import init_db

app = FastAPI(
    title="Corvus API",
    description="Discord Webhook管理API",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    await init_db()

app.include_router(router, prefix="/messages", tags=["messages"])

@app.get("/")
async def root():
    return {"status": "ok", "service": "corvus"}