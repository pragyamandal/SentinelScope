export type RiskLevel = "Low" | "Medium" | "High" | "Critical";
export type AttackStatus = "Attempt" | "Confirmed";
export type UploadStatus = "uploaded" | "processing" | "completed" | "failed";

export type AttackType =
  | "SQL Injection"
  | "XSS (Reflected)"
  | "XSS (Stored)"
  | "XSS (DOM)"
  | "Directory Traversal"
  | "Command Injection"
  | "SSRF"
  | "LFI"
  | "RFI"
  | "Credential Stuffing"
  | "Brute Force"
  | "HTTP Parameter Pollution"
  | "XXE Injection"
  | "Web Shell Upload"
  | "Typosquatting"
  | "Normal";

export type IntentLabel =
  | "Credential Theft"
  | "Database Extraction"
  | "System Access / RCE"
  | "Data Exfiltration"
  | "Reconnaissance"
  | "Service Disruption";

export interface Upload {
  id: string;
  filename: string;
  fileSize: number;
  status: UploadStatus;
  totalPackets: number;
  totalAttacks: number;
  errorMessage?: string;
  createdAt: string;
  completedAt?: string;
  progressPercent: number;
}

export interface Attack {
  id: string;
  uploadId: string;
  sourceIpAnon: string;
  sourceIpRaw?: string;
  destIp: string;
  url: string;
  httpMethod: string;
  responseCode: number;
  timestamp: string;
  attackType: AttackType;
  confidence: number;
  riskLevel: RiskLevel;
  status: AttackStatus;
  explanation: string;
  intentLabel?: IntentLabel;
  intentConfidence?: number;
  guidance: GuidanceItem[];
  predictedImpact?: string;
  predictedNextAction?: string;
}

export interface GuidanceItem {
  step: number;
  action: string;
  framework: "OWASP" | "NIST" | "MITRE ATT&CK";
  reference?: string;
}

export interface AttackerSession {
  id: string;
  uploadId: string;
  sourceIpAnon: string;
  attackCount: number;
  predictedIntent: IntentLabel;
  intentConfidence: number;
  attackProgression: AttackProgressionStep[];
  riskLevel: RiskLevel;
  firstSeen: string;
  lastSeen: string;
}

export interface AttackProgressionStep {
  order: number;
  attackType: AttackType;
  timestamp: string;
  label: string;
}

export interface DashboardSummary {
  totalDetections: number;
  totalNormal: number;
  attackTypeBreakdown: Record<string, number>;
  riskDistribution: Record<RiskLevel, number>;
  topAttackers: { sourceIpAnon: string; attackCount: number; riskLevel: RiskLevel }[];
  timeline: { timestamp: string; count: number; attacks: number }[];
}

export interface AttackFilters {
  attackTypes: AttackType[];
  sourceIp: string;
  dateFrom: string;
  dateTo: string;
  status: AttackStatus | "All";
  searchQuery: string;
  page: number;
  pageSize: number;
}
