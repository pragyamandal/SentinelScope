from scapy.all import rdpcap
from ml.predictor import predict_url


def process_pcap(file_path):
    detections = []

    try:
        packets = rdpcap(file_path)

        for packet in packets:
            try:
                # Ensure packet has TCP + Raw payload
                if packet.haslayer("TCP") and packet.haslayer("Raw"):

                    payload = packet["Raw"].load.decode(errors="ignore")

                    # Basic HTTP detection
                    if payload.startswith("GET") or payload.startswith("POST"):

                        lines = payload.split("\r\n")
                        request_line = lines[0]
                        parts = request_line.split(" ")

                        if len(parts) >= 2:
                            url = parts[1]

                            source_ip = packet["IP"].src if packet.haslayer("IP") else "Unknown"
                            destination_ip = packet["IP"].dst if packet.haslayer("IP") else "Unknown"

                            prediction = predict_url(url)

                            detections.append({
                                "source_ip": source_ip,
                                "destination_ip": destination_ip,
                                "url": url,
                                "attack_type": prediction.get("attack_type", "Unknown"),
                                "confidence": prediction.get("confidence", 0.0),
                                "risk_level": prediction.get("risk_level", "Low"),
                                "timestamp": str(packet.time),
                            })

            except Exception:
                continue

    except Exception as e:
        print("PCAP ERROR:", str(e))

    return detections