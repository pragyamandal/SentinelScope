import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchAttackerSessions } from "@/services/mockApi";
import type { AttackerSession, RiskLevel } from "@/types/sentinelscope";
import { ArrowLeft, Brain, Target } from "lucide-react";

export default function AttackerSessionView() {
  const { id } = useParams();
  const [sessions, setSessions] = useState<AttackerSession[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAttackerSessions().then(setSessions);
  }, []);

  const session = id ? sessions.find((s) => s.id === id) : null;

  // List all sessions
  if (!id) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Attacker Sessions</h1>
            <p className="text-sm text-muted-foreground">Attack progression analysis grouped by source identity</p>
          </div>
          <div className="grid gap-4">
            {sessions.map((s) => (
              <Card key={s.id} className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => navigate(`/sessions/${s.id}`)}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
                        <Target className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <code className="text-lg font-mono font-bold text-primary">{s.sourceIpAnon}</code>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-[10px]">{s.attackCount} attacks</Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(s.firstSeen).toLocaleTimeString()} — {new Date(s.lastSeen).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={s.riskLevel === "Critical" ? "destructive" : "secondary"} className="text-[10px]">{s.riskLevel}</Badge>
                      <div className="flex items-center gap-1 mt-1">
                        <Brain className="h-3 w-3 text-purple-500" />
                        <span className="text-xs text-purple-500 font-medium">{s.predictedIntent}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  // Session detail
  if (!session) return <AppLayout><div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div></AppLayout>;

  return (
    <AppLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <Button variant="ghost" size="sm" onClick={() => navigate("/sessions")}>
          <ArrowLeft className="h-4 w-4 mr-2" /> All Sessions
        </Button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <code className="text-2xl font-mono font-bold text-primary">{session.sourceIpAnon}</code>
              <Badge variant={session.riskLevel === "Critical" ? "destructive" : "secondary"}>{session.riskLevel}</Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {session.attackCount} attacks • {new Date(session.firstSeen).toLocaleString()} — {new Date(session.lastSeen).toLocaleTimeString()}
            </p>
          </div>
          <Card className="border-purple-500/30 bg-purple-500/5">
            <CardContent className="py-3 px-4 flex items-center gap-3">
              <Brain className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Predicted Intent</p>
                <p className="font-bold text-purple-500">{session.predictedIntent}</p>
              </div>
              <Badge variant="outline" className="ml-2 font-mono text-[10px]">{(session.intentConfidence * 100).toFixed(0)}%</Badge>
            </CardContent>
          </Card>
        </div>

        {/* Attack Progression Timeline */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Attack Progression Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative pl-8">
              <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-border" />
              {session.attackProgression.map((step, i) => (
                <div key={step.order} className="relative pb-8 last:pb-0">
                  <div className={`absolute left-[-22px] flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs font-bold ${
                    i === session.attackProgression.length - 1
                      ? "border-destructive bg-destructive/10 text-destructive"
                      : "border-primary bg-primary/10 text-primary"
                  }`}>
                    {step.order}
                  </div>
                  <div className="ml-4">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">{step.attackType}</Badge>
                      <span className="text-xs text-muted-foreground font-mono">
                        {new Date(step.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm mt-1">{step.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
