import { useEffect, useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fetchAttacks, exportToCSV, exportToJSON } from "@/services/mockApi";
import type { Attack, AttackType, RiskLevel, AttackStatus } from "@/types/sentinelscope";
import { Search, Download, ChevronRight, Filter } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";

const ATTACK_TYPES: AttackType[] = [
  "SQL Injection", "XSS (Reflected)", "XSS (Stored)", "XSS (DOM)",
  "Directory Traversal", "Command Injection", "SSRF", "LFI", "RFI",
  "Credential Stuffing", "Brute Force", "HTTP Parameter Pollution",
  "XXE Injection", "Web Shell Upload", "Typosquatting",
];

const riskBadge = (level: RiskLevel) => {
  const variants: Record<RiskLevel, "destructive" | "default" | "secondary" | "outline"> = {
    Critical: "destructive", High: "default", Medium: "secondary", Low: "outline",
  };
  return <Badge variant={variants[level]} className="text-[10px] font-mono">{level}</Badge>;
};

export default function AttackLog() {
  const [attacks, setAttacks] = useState<Attack[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<AttackStatus | "All">("All");
  const [selectedTypes, setSelectedTypes] = useState<AttackType[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAttacks({
      searchQuery: search,
      status: statusFilter,
      attackTypes: selectedTypes.length > 0 ? selectedTypes : undefined,
    }).then((r) => {
      setAttacks(r.attacks);
      setTotalCount(r.totalCount);
    });
  }, [search, statusFilter, selectedTypes]);

  const toggleType = (t: AttackType) => {
    setSelectedTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Attack Log</h1>
            <p className="text-sm text-muted-foreground">{totalCount} detections found</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => exportToCSV(attacks)}>
              <Download className="h-4 w-4 mr-1" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportToJSON(attacks)}>
              <Download className="h-4 w-4 mr-1" /> JSON
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search URLs, attack types, sources..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 font-mono text-sm"
                />
              </div>
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as AttackStatus | "All")}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Status</SelectItem>
                  <SelectItem value="Attempt">Attempt</SelectItem>
                  <SelectItem value="Confirmed">Confirmed</SelectItem>
                </SelectContent>
              </Select>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-1" />
                    Types {selectedTypes.length > 0 && `(${selectedTypes.length})`}
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Filter by Attack Type</SheetTitle>
                  </SheetHeader>
                  <div className="mt-4 space-y-3">
                    {ATTACK_TYPES.map((t) => (
                      <label key={t} className="flex items-center gap-3 cursor-pointer">
                        <Checkbox checked={selectedTypes.includes(t)} onCheckedChange={() => toggleType(t)} />
                        <span className="text-sm">{t}</span>
                      </label>
                    ))}
                    {selectedTypes.length > 0 && (
                      <Button variant="ghost" size="sm" onClick={() => setSelectedTypes([])}>Clear all</Button>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[140px]">Timestamp</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>URL</TableHead>
                  <TableHead>Attack Type</TableHead>
                  <TableHead className="text-center">Confidence</TableHead>
                  <TableHead className="text-center">Risk</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attacks.map((a) => (
                  <TableRow
                    key={a.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => navigate(`/attacks/${a.id}`)}
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {new Date(a.timestamp).toLocaleTimeString()}
                    </TableCell>
                    <TableCell>
                      <code className="text-xs font-mono text-primary font-bold">{a.sourceIpAnon}</code>
                    </TableCell>
                    <TableCell className="max-w-[300px]">
                      <p className="truncate font-mono text-xs">{a.url}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] whitespace-nowrap">{a.attackType}</Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-mono text-xs font-bold">{(a.confidence * 100).toFixed(0)}%</span>
                    </TableCell>
                    <TableCell className="text-center">{riskBadge(a.riskLevel)}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={a.status === "Confirmed" ? "destructive" : "secondary"} className="text-[10px]">
                        {a.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
