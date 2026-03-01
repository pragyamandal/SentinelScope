import os
import uuid
import shutil

from fastapi import APIRouter, UploadFile, File, Depends
from sqlalchemy.orm import Session

from database.database import get_db
from models.attack import Attack
from services.pcap_service import process_pcap

router = APIRouter()


# ── 1. POST /upload-pcap ──────────────────────────────────────────────────────

@router.post("/upload-pcap")
async def upload_pcap(file: UploadFile = File(...), db: Session = Depends(get_db)):

    tmp_path = f"tmp_{uuid.uuid4().hex}.pcap"

    try:
        with open(tmp_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        upload_id = uuid.uuid4().hex
        detections = process_pcap(tmp_path)

        print("TMP FILE PATH:", tmp_path)
        print("DETECTIONS FROM UPLOAD:", detections)

        for det in detections:
            record = Attack(
                id=uuid.uuid4().hex,
                upload_id=upload_id,
                source_ip=det.get("source_ip", "Unknown"),
                url=det.get("url", ""),
                attack_type=det.get("attack_type", "Unknown"),
                confidence=det.get("confidence", 0.0),
                risk_level=det.get("risk_level", "Low"),
            )
            db.add(record)

        db.commit()

    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)

    return {
        "message": "Processing complete",
        "total_detections": len(detections),
    }


# ── 2. GET /attacks ───────────────────────────────────────────────────────────

FALLBACK_TIMESTAMP = "2024-01-01T00:00:00.000Z"

@router.get("/attacks")
def get_attacks(db: Session = Depends(get_db)):
    attacks = db.query(Attack).all()

    return [
        {
            "id": attack.id,
            "timestamp": (
                attack.timestamp.isoformat() + "Z"
                if attack.timestamp
                else FALLBACK_TIMESTAMP
            ),
            "sourceIpAnon": attack.source_ip or "0.0.0.0",
            "destIp": "0.0.0.0",
            "url": attack.url or "",
            "attackType": attack.attack_type or "Unknown",
            "confidence": attack.confidence or 0.0,
            "riskLevel": attack.risk_level or "Low",
            "status": "detected",
            "httpMethod": "GET",
            "responseCode": 200,
            "explanation": (
                f"{attack.attack_type or 'Unknown'} attack detected from "
                f"{attack.source_ip or 'unknown source'} with "
                f"{round((attack.confidence or 0.0) * 100)}% confidence."
            ),
        }
        for attack in attacks
    ]


# ── 3. GET /dashboard-summary ─────────────────────────────────────────────────

@router.get("/dashboard-summary")
def dashboard_summary(db: Session = Depends(get_db)):

    attacks = db.query(Attack).all()

    risk_distribution = {"Critical": 0, "High": 0, "Medium": 0, "Low": 0}
    attack_type_breakdown = {}
    timeline = {}

    for attack in attacks:
        # Risk distribution
        level = attack.risk_level if attack.risk_level in risk_distribution else "Low"
        risk_distribution[level] += 1

        # Attack type breakdown
        attack_type_breakdown[attack.attack_type] = attack_type_breakdown.get(attack.attack_type, 0) + 1

        # Timeline (group by day)
        date_key = str(attack.created_at.date()) if hasattr(attack, "created_at") and attack.created_at else "Unknown"
        timeline[date_key] = timeline.get(date_key, 0) + 1

    timeline_list = [{"date": k, "count": v} for k, v in timeline.items()]

    return {
        "totalDetections": len(attacks),
        "riskDistribution": risk_distribution,
        "attackTypeBreakdown": attack_type_breakdown,
        "timeline": timeline_list,
    }
