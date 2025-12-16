import json
from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile
from pathlib import Path
from dependencies import verify_admin_key
from pydantic import BaseModel
from typing import List
from schemas import BannerConfig, BannerItem

router = APIRouter(prefix="/media", tags=["media"])

STATIC_DIR = Path("static")
BANNER_CONFIG = Path("banner_config.json")
STATIC_DIR.mkdir(exist_ok=True)

ALLOWED_BASENAMES = ["banner", "header_desktop", "header_mobile"]
ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"]
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

def validate_image(file: UploadFile, filename: str):
    file_stem = Path(filename).stem.lower()
    file_ext = Path(filename).suffix.lower()

    if not any(file_stem.startswith(base) for base in ALLOWED_BASENAMES):
        raise HTTPException(status_code=400,
                            detail=f"Имя файла должно начинаться с одного из: {ALLOWED_BASENAMES}")

    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400,
                            detail=f"Расширение файла должно быть одним из: {ALLOWED_EXTENSIONS}")

    if Path(file.filename).suffix.lower() != file_ext:
        raise HTTPException(status_code=400,
                            detail="Расширение файла в имени и загружаемом файле не совпадают")

    return True


@router.post("/upload/{filename}")
async def upload_image(filename: str,
                       file: UploadFile = File(...),
                       _: bool = Depends(verify_admin_key)):
    validate_image(file, filename)

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                            detail="Файл слишком большой (макс 5МБ)")

    file_path = STATIC_DIR / filename
    with open(file_path, "wb") as f:
        f.write(content)

    return {"message": f"{filename} успешно загружен", "url": f"/static/{filename}", "size": len(content)}


@router.get("/list")
def list_media(_: bool = Depends(verify_admin_key)):
    files = []
    for file in STATIC_DIR.iterdir():
        if file.suffix.lower() in ALLOWED_EXTENSIONS and file.stem.startswith(tuple(ALLOWED_BASENAMES)):
            files.append({"filename": file.name, "url": f"/static/{file.name}", "size": file.stat().st_size, "exists": True})
    return {"files": files}


@router.delete("/{filename}")
def delete_media(filename: str, _: bool = Depends(verify_admin_key)):
    file_stem = Path(filename).stem.lower()
    file_ext = Path(filename).suffix.lower()

    if not any(file_stem.startswith(base) for base in ALLOWED_BASENAMES) or file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                            detail=f"Имя файла должно быть из {ALLOWED_BASENAMES} с расширением из {ALLOWED_EXTENSIONS}")

    file_path = STATIC_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Файл не найден")

    file_path.unlink()
    return {"message": f"{filename} успешно удалён"}


def load_banner_config():
    if not BANNER_CONFIG.exists():
        return {"banners": [], "interval": 5}
    with open(BANNER_CONFIG, "r", encoding="utf-8") as f:
        return json.load(f)


def save_banner_config(data):
    with open(BANNER_CONFIG, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=4)


@router.post("/config")
def update_banner_config(config: BannerConfig, _: bool = Depends(verify_admin_key)):
    if config.interval < 1:
        raise HTTPException(status_code=400, detail="Интервал должен быть > 0")
    save_banner_config(config.dict())
    return {"status": "ok", "config": config.dict()}


@router.get("/config")
def get_banner_config():
    return load_banner_config()

@router.delete("/{filename}")
def delete_media(filename: str, _: bool = Depends(verify_admin_key)):
    file_stem = Path(filename).stem.lower()
    file_ext = Path(filename).suffix.lower()

    if not any(file_stem.startswith(base) for base in ALLOWED_BASENAMES) or file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                            detail=f"Имя файла должно быть из {ALLOWED_BASENAMES} с расширением из {ALLOWED_EXTENSIONS}")

    file_path = STATIC_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Файл не найден")

    file_path.unlink() 

    if BANNER_CONFIG.exists():
        with open(BANNER_CONFIG, "r", encoding="utf-8") as f:
            config = json.load(f)
        config["banners"] = [b for b in config.get("banners", []) if Path(b["file"]).name != filename]
        with open(BANNER_CONFIG, "w", encoding="utf-8") as f:
            json.dump(config, f, ensure_ascii=False, indent=4)

    return {"message": f"{filename} успешно удалён и конфиг обновлён"}

