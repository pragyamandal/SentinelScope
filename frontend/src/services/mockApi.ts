// ================= EXPORT FUNCTIONS =================

export function exportToCSV(attacks: Attack[]): void {

  const headers = [
    "ID",
    "Timestamp",
    "Source",
    "Destination",
    "URL",
    "Attack Type",
    "Confidence",
    "Risk Level"
  ];

  const rows = attacks.map(a => [
    a.id,
    a.timestamp,
    a.sourceIpAnon,
    a.destIp,
    a.url,
    a.attackType,
    a.confidence,
    a.riskLevel
  ]);

  const csv =
    headers.join(",") +
    "\n" +
    rows.map(r => r.join(",")).join("\n");

  downloadFile(csv, "attacks.csv", "text/csv");
}

export function exportToJSON(attacks: Attack[]): void {

  const json = JSON.stringify(attacks, null, 2);

  downloadFile(json, "attacks.json", "application/json");
}

function downloadFile(content: string, filename: string, type: string) {

  const blob = new Blob([content], { type });

  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");

  a.href = url;
  a.download = filename;

  a.click();

  URL.revokeObjectURL(url);
}
import type {
  Attack,
  AttackFilters,
  AttackerSession,
  DashboardSummary,
  Upload,
} from "@/types/sentinelscope";

import { groupAttacksIntoSessions } from "@/utils/sessionGrouping";

const BASE_URL = "http://127.0.0.1:8000";

// ================= UPLOAD =================

export async function simulateUpload(
  file: File,
  onProgress: (upload: Upload) => void
): Promise<Upload> {

  const upload: Upload = {
    id: `upload-${Date.now()}`,
    filename: file.name,
    fileSize: file.size,
    status: "processing",
    totalPackets: 0,
    totalAttacks: 0,
    createdAt: new Date().toISOString(),
    progressPercent: 50,
  };

  onProgress(upload);

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${BASE_URL}/upload-pcap`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  upload.status = "completed";
  upload.progressPercent = 100;
  upload.totalAttacks = result.total_detections;
  upload.completedAt = new Date().toISOString();

  onProgress(upload);

  return upload;
}

// ================= ATTACKS =================

export async function fetchAttacks(
  filters: Partial<AttackFilters>
): Promise<{ attacks: Attack[]; totalCount: number }> {

  const response = await fetch(`${BASE_URL}/attacks`);

  const data = await response.json();

  return {
    attacks: data,
    totalCount: data.length,
  };
}

// ================= DASHBOARD =================

export async function fetchDashboardSummary() {
  const response = await fetch("http://localhost:8000/dashboard-summary");
  const data = await response.json();

  return {
    totalDetections: data.totalDetections,
    riskDistribution: data.riskDistribution,
    attackTypeBreakdown: data.attackTypeBreakdown,
    timeline: data.timeline,
  };
}
// ================= OPTIONAL =================

export async function fetchAttackById(id: string): Promise<Attack | undefined> {

  const response = await fetch(`${BASE_URL}/attacks`);

  const data = await response.json();

  return data.find((a: Attack) => a.id === id);
}

export async function fetchAttackerSessions(): Promise<AttackerSession[]> {
  const { attacks } = await fetchAttacks({});
  const groupedSessions = groupAttacksIntoSessions(attacks);

  return groupedSessions.map((session, index) => {
    const sortedAttacks = session.attacks;
    const firstAttack = sortedAttacks[0];
    const lastAttack = sortedAttacks[sortedAttacks.length - 1];

    const riskWeight: Record<string, number> = { Low: 1, Medium: 2, High: 3, Critical: 4 };
    const maxRiskAttack = sortedAttacks.reduce((max, current) => {
      return riskWeight[current.riskLevel] > riskWeight[max.riskLevel] ? current : max;
    }, sortedAttacks[0]);

    return {
      id: `session-${index + 1}`,
      uploadId: firstAttack.uploadId,
      sourceIpAnon: session.sourceId,
      attackCount: sortedAttacks.length,
      predictedIntent: "Reconnaissance", // Default placeholder intent
      intentConfidence: 0.0,
      riskLevel: maxRiskAttack.riskLevel,
      firstSeen: firstAttack.timestamp,
      lastSeen: lastAttack.timestamp,
      attackProgression: sortedAttacks.map((attack, i) => ({
        order: i + 1,
        attackType: attack.attackType,
        timestamp: attack.timestamp,
        label: attack.explanation,
      })),
    };
  });
}

export async function fetchUploadStatus(): Promise<Upload> {
  throw new Error("Not implemented");
}