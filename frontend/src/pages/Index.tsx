import { useState, useCallback } from "react";
import { Upload as UploadIcon, FileUp, Shield, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { simulateUpload } from "@/services/mockApi";
import type { Upload } from "@/types/sentinelscope";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";

const Index = () => {
  const [upload, setUpload] = useState<Upload | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();

  const handleFile = useCallback(async (file: File) => {
    const validTypes = [".pcap", ".pcapng"];
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (!validTypes.includes(ext)) {
      alert("Invalid file type. Please upload a .pcap or .pcapng file.");
      return;
    }
    if (file.size > 1024 * 1024 * 1024) {
      alert("File too large. Maximum size is 1 GB.");
      return;
    }
    setIsProcessing(true);
    await simulateUpload(file, (u) => setUpload({ ...u }));
    setIsProcessing(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const statusIcon = {
    uploaded: <UploadIcon className="h-5 w-5 text-blue-500" />,
    processing: <AlertTriangle className="h-5 w-5 text-orange-500 animate-pulse" />,
    completed: <CheckCircle2 className="h-5 w-5 text-primary" />,
    failed: <XCircle className="h-5 w-5 text-destructive" />,
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Hero */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-xs font-mono uppercase tracking-widest text-primary">SentinelScope</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">URL Attack Detection & Intelligence</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Upload a PCAP file to automatically detect, classify, and analyse URL-based cyber attacks with AI-powered intelligence.
          </p>
        </div>

        {/* Upload Zone */}
        <Card className={`transition-all duration-300 ${isDragging ? "border-primary glow-green" : "border-border"}`}>
          <CardContent className="p-0">
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className="relative flex flex-col items-center justify-center gap-4 p-12 text-center cursor-pointer rounded-lg"
              onClick={() => document.getElementById("file-input")?.click()}
            >
              <input
                id="file-input"
                type="file"
                accept=".pcap,.pcapng"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
                <FileUp className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-lg font-semibold">Drop your PCAP file here</p>
                <p className="text-sm text-muted-foreground mt-1">
                  or click to browse — supports <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">.pcap</code> and <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">.pcapng</code> up to 1 GB
                </p>
              </div>
              <Button variant="outline" size="sm" className="mt-2" disabled={isProcessing}>
                <UploadIcon className="h-4 w-4 mr-2" />
                Select File
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Processing Status */}
        {upload && (
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {statusIcon[upload.status]}
                  <div>
                    <CardTitle className="text-base">{upload.filename}</CardTitle>
                    <CardDescription className="font-mono text-xs">
                      {(upload.fileSize / (1024 * 1024)).toFixed(1)} MB
                    </CardDescription>
                  </div>
                </div>
                <Badge
                  variant={upload.status === "completed" ? "default" : upload.status === "failed" ? "destructive" : "secondary"}
                  className="font-mono text-xs uppercase"
                >
                  {upload.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Progress value={upload.progressPercent} className="h-2" />
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold font-mono">{upload.totalPackets.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Packets Processed</p>
                </div>
                <div>
                  <p className="text-2xl font-bold font-mono text-primary">{upload.totalAttacks}</p>
                  <p className="text-xs text-muted-foreground">Attacks Detected</p>
                </div>
                <div>
                  <p className="text-2xl font-bold font-mono">{upload.progressPercent}%</p>
                  <p className="text-xs text-muted-foreground">Progress</p>
                </div>
              </div>
              {upload.status === "completed" && (
                <Button onClick={() => navigate("/dashboard")} className="w-full">
                  View Detection Dashboard →
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: "11+ Attack Types", desc: "SQL Injection, XSS, SSRF, LFI, RFI, Command Injection, and more" },
            { title: "Intent Prediction", desc: "AI predicts attacker goals — credential theft, data extraction, system access" },
            { title: "Privacy-First", desc: "IPs anonymised by default. Compliant reporting without exposing PII" },
          ].map((f) => (
            <Card key={f.title} className="border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">{f.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default Index;
