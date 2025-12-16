from datetime import datetime
import json
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from schemas import ServerCreate, ServerUpdate, ServerResponse
from dependencies import verify_admin_key

router = APIRouter(prefix="/servers", tags=["servers"])

DATA_FILE = Path("servers.json")

def load_data():
    if not DATA_FILE.exists() or DATA_FILE.stat().st_size == 0:
        return []
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError:
        return []

def save_data(data):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

@router.get("/", response_model=List[ServerResponse])
def get_servers():
    return load_data()

@router.post("/", response_model=ServerResponse)
def create_server(server: ServerCreate, _: bool = Depends(verify_admin_key)):
    data = load_data()
    new_id = (max([s["id"] for s in data], default=0) + 1) if data else 1
    now = datetime.utcnow().isoformat()

    new_server = {
        "id": new_id,
        "created_at": now,
        "updated_at": now,
        **server.dict()
    }

    data.append(new_server)
    save_data(data)
    return new_server

@router.put("/{server_id}", response_model=ServerResponse)
def update_server(server_id: int, server_update: ServerUpdate, _: bool = Depends(verify_admin_key)):
    data = load_data()
    for srv in data:
        if srv["id"] == server_id:
            update_data = server_update.dict(exclude_unset=True)
            for field, value in update_data.items():
                srv[field] = value
            srv["updated_at"] = datetime.utcnow().isoformat()
            save_data(data)
            return srv
    raise HTTPException(status_code=404, detail="Server not found")

@router.delete("/{server_id}")
def delete_server(server_id: int, _: bool = Depends(verify_admin_key)):
    data = load_data()
    new_data = [srv for srv in data if srv["id"] != server_id]
    if len(new_data) == len(data):
        raise HTTPException(status_code=404, detail="Server not found")
    save_data(new_data)
    return {"message": "Server deleted successfully"}
