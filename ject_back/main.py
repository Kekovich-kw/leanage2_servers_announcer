from fastapi import FastAPI, Response, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
from fastapi.responses import FileResponse
import os
from dotenv import load_dotenv

load_dotenv()

from routers import servers, admin, media

static_dir = Path("static")
static_dir.mkdir(exist_ok=True)

app = FastAPI(
    title="app",
    description="Backend API for my L2 servers app listing website (JSON-based)",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/static/{filename:path}")
async def static_file(filename: str, response: Response):
    file_path = static_dir / filename
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")
    
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET,HEAD,OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "*"
    
    return FileResponse(file_path)

app.include_router(servers.router)
app.include_router(admin.router)
app.include_router(media.router)

@app.get("/")
def root():
    return {
        "message": "My L2 servers app API (JSON edition)",
        "version": "1.0.0",
        "documentation": "/docs"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, port=8000)
