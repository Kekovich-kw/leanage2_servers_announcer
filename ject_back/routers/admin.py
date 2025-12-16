from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db
from models import Server
from schemas import ServerCreate
from dependencies import verify_admin_key
from dotenv import load_dotenv
import os

# Загружаем .env
load_dotenv()

router = APIRouter(prefix="/admin", tags=["admin"])

class AdminLoginRequest(BaseModel):
    key: str

@router.post("/login")
def admin_login(data: AdminLoginRequest):
    admin_key = os.getenv("ADMIN_KEY")
    if not admin_key:
        return {"success": False, "error": "Server misconfiguration: ADMIN_KEY not set"}
    
    if data.key == admin_key:
        return {"success": True}
    
    return {"success": False, "error": "Invalid key"}


@router.get("/")
def admin_panel(_: bool = Depends(verify_admin_key)):
    return {"message": "Admin access granted", "status": "authenticated"}


@router.get("/stats")
def admin_stats(
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_key)
):
    total_servers = db.query(Server).count()
    active_servers = db.query(Server).filter(Server.status == True).count()
    inactive_servers = total_servers - active_servers
    
    return {
        "total_servers": total_servers,
        "active_servers": active_servers,
        "inactive_servers": inactive_servers
    }

@router.post("/servers/sync")
def sync_servers_from_json(
    servers_data: list[dict],
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin_key)
):
    """
    Синхронизирует список серверов в базе с переданным JSON.
    """
    if not isinstance(servers_data, list):
        raise HTTPException(status_code=400, detail="Invalid JSON format, expected a list")

    json_servers = {s["name"]: s for s in servers_data}
    db_servers = db.query(Server).all()
    db_server_names = {s.name for s in db_servers}

    # Удаление лишних серверов
    names_to_delete = db_server_names - set(json_servers.keys())
    for name in names_to_delete:
        db.query(Server).filter_by(name=name).delete()

    added = 0
    updated = 0

    for name, data in json_servers.items():
        try:
            server_data = ServerCreate(**data)
        except Exception as e:
            raise HTTPException(status_code=422, detail=f"Ошибка валидации сервера '{name}': {e}")

        existing = db.query(Server).filter_by(name=name).first()
        if existing:
            existing.url = server_data.url
            existing.open_date = server_data.open_date
            existing.rating = server_data.rating
            existing.status = server_data.status
            existing.description = server_data.description
            updated += 1
        else:
            new_server = Server(**server_data.dict())
            db.add(new_server)
            added += 1

    db.commit()

    return {
        "status": "success",
        "added": added,
        "updated": updated,
        "deleted": len(names_to_delete)
    }
