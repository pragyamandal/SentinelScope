import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fetchDashboardSummary, fetchAttackerSessions } from "@/services/mockApi";
import type { DashboardSummary, AttackerSession, RiskLevel } from "@/types/sentinelscope";
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar,
} from "recharts";
import { Shield, AlertTriangle, Activity, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

const riskColors: Record<RiskLevel, string> = {
  Critical: "hsl(0, 72%, 51%)",
  High: "hsl(38, 92%, 50%)",
  Medium: "hsl(200, 75%, 50%)",
  Low: "hsl(152, 70%, 40%)",
};

const CHART_COLORS = [
  "hsl(152, 70%, 45%)", "hsl(200, 75%, 50%)", "hsl(38, 92%, 50%)",
  "hsl(0, 72%, 51%)", "hsl(270, 60%, 55%)", "hsl(180, 60%, 45%)",
  "hsl(320, 60%, 50%)", "hsl(60, 70%, 45%)", "hsl(220, 60%, 55%)",
  "hsl(30, 80%, 50%)", "hsl(150, 50%, 55%)", "hsl(0, 50%, 65%)",
  "hsl(240, 50%, 55%)", "hsl(90, 60%, 45%)", "hsl(350, 70%, 55%)",
];

export default function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [sessions, setSessions] = useState<AttackerSession[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardSummary().then(setSummary);
    fetchAttackerSessions().then(setSessions);
  }, []);

  if (!summary) return <AppLayout><div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div></AppLayout>;

  const attackTypeBreakdown = summary.attackTypeBreakdown || {};
  const riskDistribution = summary.riskDistribution || {};
  const timeline = summary.timeline || [];

  const pieData = Object.entries(attackTypeBreakdown).map(([name, value]) => ({ name, value }));
  const riskPieData = Object.entries(riskDistribution).map(([name, value]) => ({ name, value }));
  const timelineData = timeline.map((t) => ({
    time: t.date,
    count: t.count,
  }));

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Detection Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview of URL attack intelligence from processed PCAP data</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Activity className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold font-mono">{summary.totalDetections}</p>
                  <p className="text-xs text-muted-foreground">Total Packets</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-destructive/30 glow-red">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold font-mono text-destructive">{summary.totalDetections}</p>
                  <p className="text-xs text-muted-foreground">Attacks Detected</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10">
                  <Shield className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold font-mono">{riskDistribution.Critical ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Critical Threats</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
                  <Users className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold font-mono">{sessions.length}</p>
                  <p className="text-xs text-muted-foreground">Unique Attackers</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Attack Timeline */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Attack Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                    <Area type="monotone" dataKey="count" stroke="hsl(0, 72%, 51%)" fill="hsl(0, 72%, 51%)" fillOpacity={0.15} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Attack Type Distribution */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Attack Type Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={2} dataKey="value">
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Risk Distribution */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Risk Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={riskPieData} layout="vertical">
                    <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" width={60} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {riskPieData.map((entry) => (
                        <Cell key={entry.name} fill={riskColors[entry.name as RiskLevel]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Top Attackers */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Top Attacker Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => navigate(`/sessions/${s.id}`)}
                  >
                    <div className="flex items-center gap-3">
                      <code className="text-sm font-mono font-bold text-primary">{s.sourceIpAnon}</code>
                      <Badge variant="outline" className="text-[10px]">{s.attackCount} attacks</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{s.predictedIntent}</span>
                      <Badge
                        variant={s.riskLevel === "Critical" ? "destructive" : "secondary"}
                        className="text-[10px]"
                      >
                        {s.riskLevel}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
