import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.middleware.sessions import SessionMiddleware

from data.seed import seed
from routes import auth, dashboard, mahasiswa, mata_kuliah, tugas

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / "frontend"


@asynccontextmanager
async def lifespan(app: FastAPI):
    if os.environ.get("SEED_DATA") == "1":
        seed()
    yield


app = FastAPI(
    lifespan=lifespan,
    title="Aplikasi Manajemen Tugas Mahasiswa",
    description="REST API untuk manajemen mahasiswa, mata kuliah, dan tugas (tanpa database).",
    version="1.0.0",
)

SECRET_KEY = os.environ.get("SECRET_KEY", "dev-secret-key-ganti-di-produksi")
app.add_middleware(SessionMiddleware, secret_key=SECRET_KEY, same_site="lax")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://aplikasi-manajemen-tugas-frontend.vercel.app",
        "https://aplikasi-manajemen-tugas-frontend-mrcqn4mnz-mutiara1904.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def add_no_cache_headers(request, call_next):
    response = await call_next(request)
    path = request.url.path
    if path.startswith("/css/") or path.startswith("/js/"):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response


app.include_router(auth.router)
app.include_router(mahasiswa.router)
app.include_router(mata_kuliah.router)
app.include_router(tugas.router)
app.include_router(dashboard.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
