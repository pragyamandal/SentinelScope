import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchAttackById } from "@/services/mockApi";
import type { Attack, RiskLevel } from "@/types/sentinelscope";
import { ArrowLeft, Shield, Brain, AlertTriangle, BookOpen, ExternalLink } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const riskColors: Record<RiskLevel, string> = {
  Critical: "text-destructive border-destructive/30 bg-destructive/5",
  High: "text-orange-500 border-orange-500/30 bg-orange-500/5",
  Medium: "text-blue-500 border-blue-500/30 bg-blue-500/5",
  Low: "text-primary border-primary/30 bg-primary/5",
};

export default function AttackDetail() {
  const { id } = useParams();
  const [attack, setAttack] = useState<Attack | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (id) fetchAttackById(id).then((a) => setAttack(a ?? null));
  }, [id]);

  if (!attack) return <AppLayout><div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div></AppLayout>;

  return (
    <AppLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </Button>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">{attack.attackType}</Badge>
              <Badge variant={attack.status === "Confirmed" ? "destructive" : "secondary"} className="text-[10px]">{attack.status}</Badge>
            </div>
            <h1 className="text-xl font-bold tracking-tight font-mono break-all">{attack.url}</h1>
            <p className="text-sm text-muted-foreground">
              {new Date(attack.timestamp).toLocaleString()} • {attack.httpMethod} • Response {attack.responseCode}
            </p>
          </div>
          <div className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${riskColors[attack.riskLevel]}`}>
            <AlertTriangle className="h-5 w-5" />
            <div>
              <p className="text-xs uppercase tracking-widest font-bold">{attack.riskLevel} Risk</p>
              <p className="text-lg font-mono font-bold">{(attack.confidence * 100).toFixed(1)}%</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-4 text-center">
              <p className="text-xs text-muted-foreground">Source</p>
              <code className="text-sm font-mono font-bold text-primary">{attack.sourceIpAnon}</code>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 text-center">
              <p className="text-xs text-muted-foreground">Target</p>
              <code className="text-sm font-mono">{attack.destIp}</code>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 text-center">
              <p className="text-xs text-muted-foreground">Method</p>
              <code className="text-sm font-mono">{attack.httpMethod} → {attack.responseCode}</code>
            </CardContent>
          </Card>
        </div>

        {/* Explainability Panel */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Detection Explanation</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{attack.explanation}</p>
          </CardContent>
        </Card>

        {/* Intent Prediction Panel */}
        {attack.intentLabel && (
          <Card className="border-purple-500/30">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-500" />
                <CardTitle className="text-base">Attacker Intent Prediction</CardTitle>
                <Badge variant="outline" className="text-[10px] ml-auto font-mono">
                  {((attack.intentConfidence ?? 0) * 100).toFixed(0)}% confidence
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge className="bg-purple-500/10 text-purple-500 border border-purple-500/30">{attack.intentLabel}</Badge>
              </div>
              {attack.predictedImpact && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Predicted Impact</p>
                  <p className="text-sm">{attack.predictedImpact}</p>
                </div>
              )}
              {attack.predictedNextAction && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Predicted Next Action</p>
                  <p className="text-sm">{attack.predictedNextAction}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Risk & Guidance Panel */}
        {attack.guidance.length > 0 && (
          <Card className="border-primary/30">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Security Guidance</CardTitle>
              </div>
              <CardDescription>Context-aware remediation steps from recognised security frameworks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {attack.guidance.map((g) => (
                <div key={g.step} className="flex gap-4">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {g.step}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm">{g.action}</p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[9px]">{g.framework}</Badge>
                      {g.reference && <span className="text-[10px] text-muted-foreground">{g.reference}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
