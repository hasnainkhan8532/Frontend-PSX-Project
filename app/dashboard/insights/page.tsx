"use client";
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type Sector = { name: string; changePct: number };
type Mover = { ticker: string; name: string; changePct: number };
type Alert = { id: string; text: string; ts: string };

function seedFrom(label: string, bucket: number) {
  // Simple deterministic integer seed
  let n = bucket;
  for (const c of label) n = (n * 31 + c.charCodeAt(0)) % 1000000007;
  return n;
}
function pseudoChange(label: string, bucket: number, span = 5) {
  // Deterministic change in range approx -span..+span
  const s = seedFrom(label, bucket);
  const sign = (s % 2) === 0 ? 1 : -1;
  const mag = (s % 1000) / 1000; // 0..1
  return Math.round((sign * (0.3 + mag * span)) * 10) / 10;
}

export default function InsightsPage() {
  const [bucket, setBucket] = useState(0); // updated after mount
  const [dismissed, setDismissed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Initialize bucket on client to avoid hydration mismatch
    setBucket(Math.floor(Date.now() / 60000));
  }, []);

  const sectors = useMemo<Sector[]>(() => {
    const names = ["Energy", "Financials", "Cement", "Tech", "Fertilizers", "Textiles", "Pharma", "Utilities"];
    return names.map((n) => ({ name: n, changePct: pseudoChange(n, bucket, 4) }));
  }, [bucket]);

  const movers = useMemo<Mover[]>(() => {
    const list = [
      { t: "OGDC", n: "Oil & Gas Dev." },
      { t: "HBL", n: "Habib Bank" },
      { t: "LUCK", n: "Lucky Cement" },
      { t: "SYS", n: "Systems Ltd." },
      { t: "FFC", n: "Fauji Fert." },
      { t: "PSO", n: "Pakistan State Oil" },
      { t: "ENGRO", n: "Engro Corp." },
      { t: "TRG", n: "TRG Pakistan" },
    ];
    const withChg = list.map((x) => ({ ticker: x.t, name: x.n, changePct: pseudoChange(x.t, bucket, 7) }));
    return withChg.sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).slice(0, 6);
  }, [bucket]);

  const kseChange = useMemo(() => {
    const val = sectors.reduce((a, s) => a + s.changePct, 0) / (sectors.length || 1);
    return Math.round(val * 10) / 10;
  }, [sectors]);

  const winners = useMemo(() => [...sectors].sort((a, b) => b.changePct - a.changePct).slice(0, 2), [sectors]);
  const losers = useMemo(() => [...sectors].sort((a, b) => a.changePct - b.changePct).slice(0, 2), [sectors]);

  const summary = useMemo(() => {
    const dir = kseChange >= 0 ? "up" : "down";
    const abs = Math.abs(kseChange).toFixed(1);
    const winText = winners.map((w) => w.name).join(" & ");
    const loseText = losers.map((l) => l.name).join(" & ");
    const driver = movers[0]?.name ?? "a large cap";
    const takeaway = kseChange >= 0 ? "Consider adding to winners on pullbacks." : "Tighten risk and watch support levels.";
    return `KSE‑100 is ${dir} ${abs}% on mixed breadth. Top sectors: ${winText}. Weak spots: ${loseText}. ${driver} led today’s action. ${takeaway}`;
  }, [kseChange, winners, losers, movers]);

  const alerts = useMemo<Alert[]>(() => {
    const base: Alert[] = [
      { id: "a1", text: `${movers[0]?.ticker ?? "OGDC"}: price swing ${Math.abs(movers[0]?.changePct ?? 3)}%`, ts: new Date().toLocaleTimeString() },
      { id: "a2", text: `${winners[0]?.name ?? "Tech"} breaking above weekly high`, ts: new Date().toLocaleTimeString() },
      { id: "a3", text: `${losers[0]?.name ?? "Cement"} sector under pressure`, ts: new Date().toLocaleTimeString() },
    ];
    return base.filter((a) => !dismissed[a.id]);
  }, [movers, winners, losers, dismissed]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Market Insights & Alerts</h1>
          <p className="text-sm text-muted-foreground">Movers, sector heatmap and a short daily summary.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => setBucket((b) => b + 1)}>Refresh</Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Daily Market Summary</CardTitle>
            <CardDescription>Auto‑generated snapshot</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm leading-6">{summary}</div>
            <Separator className="my-4" />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border p-3">
                <div className="text-xs text-muted-foreground">KSE‑100</div>
                <div className={cn("text-2xl font-semibold", kseChange >= 0 ? "text-primary" : "text-destructive")}>{kseChange.toFixed(1)}%</div>
              </div>
              <div className="rounded-md border p-3">
                <div className="text-xs text-muted-foreground">Top movers</div>
                <div className="mt-1 grid gap-2 text-sm">
                  {movers.slice(0, 3).map((m) => (
                    <div key={m.ticker} className="flex items-center justify-between">
                      <span className="font-medium">{m.ticker}</span>
                      <span className={cn(m.changePct >= 0 ? "text-primary" : "text-destructive")}>{m.changePct.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alerts</CardTitle>
            <CardDescription>Targeted notices</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {alerts.length === 0 ? (
              <div className="text-sm text-muted-foreground">No new alerts</div>
            ) : (
              alerts.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                  <div>
                    <div className="font-medium">{a.text}</div>
                    <div className="text-xs text-muted-foreground">{a.ts}</div>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => setDismissed((d) => ({ ...d, [a.id]: true }))}>Dismiss</Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sector Heatmap</CardTitle>
          <CardDescription>Change by sector</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {sectors.map((s) => (
            <div key={s.name} className={cn(
              "rounded-md border p-3 text-sm transition-colors",
              s.changePct >= 0 ? "bg-primary/10 border-primary/30" : "bg-destructive/10 border-destructive/30"
            )}>
              <div className="flex items-center justify-between">
                <span className="font-medium">{s.name}</span>
                <span className={cn(s.changePct >= 0 ? "text-primary" : "text-destructive")}>{s.changePct.toFixed(1)}%</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}


