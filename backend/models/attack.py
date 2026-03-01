from sqlalchemy import Column, String, Float, DateTime
from datetime import datetime
from database.database import Base


class Attack(Base):
    __tablename__ = "attacks"

    id = Column(String, primary_key=True, index=True)
    upload_id = Column(String, nullable=False)
    source_ip = Column(String)
    url = Column(String)
    attack_type = Column(String)
    confidence = Column(Float)
    risk_level = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)
