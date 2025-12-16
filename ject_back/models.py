from sqlalchemy import Column, Integer, String, DateTime, Boolean, JSON
from database import Base
from datetime import datetime
from pydantic import BaseModel

class Server(Base):
    __tablename__ = "servers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    url = Column(String, nullable=False)
    open_date = Column(String, nullable=False)
    rating = Column(String, nullable=False)
    status = Column(Boolean, default=True)
    description = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class LinksUpdate(BaseModel):
    header: str | None = None
    banner: str | None = None