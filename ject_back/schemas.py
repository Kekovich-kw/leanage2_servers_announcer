from pydantic import BaseModel, Field
from datetime import datetime
from typing import Dict, Any, Optional, List


class ServerBase(BaseModel):
    name: str
    url: str
    open_date: str
    rating: str
    status: bool = True
    description: Optional[Dict[str, Any]] = None

class ServerCreate(ServerBase):
    pass

class ServerUpdate(BaseModel):
    name: Optional[str] = None
    url: Optional[str] = None
    open_date: Optional[str] = None
    rating: Optional[str] = None
    status: Optional[bool] = None
    description: Optional[Dict[str, Any]] = None

class ServerResponse(ServerBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class AdminAuth(BaseModel):
    api_key: str

class BannerItem(BaseModel):
    file: str
    url: str

class BannerConfig(BaseModel):
    banners: List[BannerItem]
    interval: int = 5