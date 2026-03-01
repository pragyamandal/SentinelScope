from sqlalchemy import Column, String, DateTime
from datetime import datetime
from database.database import Base


class Upload(Base):
    __tablename__ = "uploads"

    id = Column(String, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    status = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
