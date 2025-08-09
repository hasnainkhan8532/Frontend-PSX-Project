"use client";
import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/toast";
import { loadLocal, saveLocal } from "@/lib/storage";
import { Skeleton } from "@/components/ui/skeleton";

type Theme = "dividend" | "growth" | "balanced" | "tech" | "cement";
type AllocationMethod = "equal" | "risk_adjusted" | "return_optimized";

interface BuilderAnswers {
  theme: Theme;
  targetReturnPct: number; // annual target
  maxStockExposurePct: number;
  maxSectorExposurePct: number;
  rebalanceFreq: "monthly" | "quarterly" | "semiannual" | "annual";
  monthlyContribution: number;
  allocationMethod: AllocationMethod;
}

const DEFAULT_ANSWERS: BuilderAnswers = {
  theme: "balanced",
  targetReturnPct: 15,
  maxStockExposurePct: 25,
  maxSectorExposurePct: 50,
  rebalanceFreq: "quarterly",
  monthlyContribution: 20000,
  allocationMethod: "equal",
};

interface StockMeta {
  ticker: string;
  name: string;
  sector: string;
  dividendYieldPct: number;
  expectedReturnPct: number; // heuristic expected annual return
  riskScore: number; // 1 (low) - 5 (high)
}

const STOCKS: StockMeta[] = [
  { ticker: "OGDC", name: "Oil & Gas Dev.", sector: "Energy", dividendYieldPct: 10, expectedReturnPct: 12, riskScore: 2 },
  { ticker: "HBL", name: "Habib Bank", sector: "Financials", dividendYieldPct: 8, expectedReturnPct: 11, riskScore: 2 },
  { ticker: "LUCK", name: "Lucky Cement", sector: "Cement", dividendYieldPct: 3, expectedReturnPct: 16, riskScore: 3 },
  { ticker: "SYS", name: "Systems Ltd.", sector: "Tech", dividendYieldPct: 1, expectedReturnPct: 22, riskScore: 4 },
  { ticker: "FFC", name: "Fauji Fert.", sector: "Materials", dividendYieldPct: 12, expectedReturnPct: 13, riskScore: 1 },
  { ticker: "ENGRO", name: "Engro Corp.", sector: "Conglomerate", dividendYieldPct: 7, expectedReturnPct: 14, riskScore: 2 },
  { ticker: "PSO", name: "Pakistan State Oil", sector: "Energy", dividendYieldPct: 6, expectedReturnPct: 12, riskScore: 3 },
  { ticker: "DGKC", name: "DG Khan Cement", sector: "Cement", dividendYieldPct: 2, expectedReturnPct: 15, riskScore: 3 },
];

interface HoldingPlan {
  ticker: string;
  name: string;
  sector: string;
  weightPct: number;
}

function selectUniverse(theme: Theme): StockMeta[] {
  switch (theme) {
    case "dividend":
      return STOCKS.filter((s) => s.dividendYieldPct >= 6).slice(0, 6);
    case "growth":
      return STOCKS.filter((s) => s.expectedReturnPct >= 15).slice(0, 6);
    case "tech":
      return STOCKS.filter((s) => s.sector === "Tech").concat(STOCKS.filter((s) => s.expectedReturnPct >= 15)).slice(0, 6);
    case "cement":
      return STOCKS.filter((s) => s.sector === "Cement").concat(STOCKS.filter((s) => s.expectedReturnPct >= 14)).slice(0, 6);
    default:
      return STOCKS.slice(0, 6);
  }
}

function buildAllocation(theme: Theme, method: AllocationMethod): HoldingPlan[] {
  const universe = selectUniverse(theme);
  if (universe.length === 0) return [];
  if (method === "equal") {
    const w = Math.round((100 / universe.length) * 10) / 10;
    return universe.map((s) => ({ ticker: s.ticker, name: s.name, sector: s.sector, weightPct: w }));
  }
  if (method === "risk_adjusted") {
    const invRisk = universe.map((s) => ({ s, w: 1 / Math.max(1, s.riskScore) }));
    const total = invRisk.reduce((a, x) => a + x.w, 0);
    return invRisk.map(({ s, w }) => ({ ticker: s.ticker, name: s.name, sector: s.sector, weightPct: Math.round((w / total) * 1000) / 10 }));
  }
  // return_optimized: tilt by expected return
  const byReturn = universe.map((s) => ({ s, w: Math.max(0.5, (s.expectedReturnPct - 10) / 10) }));
  const total = byReturn.reduce((a, x) => a + x.w, 0);
  return byReturn.map(({ s, w }) => ({ ticker: s.ticker, name: s.name, sector: s.sector, weightPct: Math.round((w / total) * 1000) / 10 }));
}

function clampExposure(plan: HoldingPlan[], maxStockPct: number, maxSectorPct: number): HoldingPlan[] {
  // Enforce max per-stock and per-sector exposure by scaling
  const adjusted = plan.map((p) => ({ ...p }));
  // Cap per-stock
  adjusted.forEach((p) => {
    if (p.weightPct > maxStockPct) p.weightPct = maxStockPct;
  });
  // Cap per-sector by proportional scaling within each sector
  const sectorTotals: Record<string, number> = {};
  adjusted.forEach((p) => (sectorTotals[p.sector] = (sectorTotals[p.sector] ?? 0) + p.weightPct));
  Object.entries(sectorTotals).forEach(([sector, total]) => {
    if (total > maxSectorPct) {
      const scale = maxSectorPct / total;
      adjusted.forEach((p) => {
        if (p.sector === sector) p.weightPct = Math.round(p.weightPct * scale * 10) / 10;
      });
    }
  });
  // Renormalize to 100%
  const sum = adjusted.reduce((a, x) => a + x.weightPct, 0);
  return adjusted.map((p) => ({ ...p, weightPct: Math.round((p.weightPct / sum) * 1000) / 10 }));
}

function estimatePerformance(plan: HoldingPlan[]): { expectedReturnPct: number; dividendYieldPct: number; volatilityPct: number } {
  if (plan.length === 0) return { expectedReturnPct: 0, dividendYieldPct: 0, volatilityPct: 0 };
  const byTicker: Record<string, StockMeta> = Object.fromEntries(STOCKS.map((s) => [s.ticker, s]));
  let exp = 0;
  let div = 0;
  let vol = 0;
  plan.forEach((p) => {
    const s = byTicker[p.ticker];
    exp += (s?.expectedReturnPct ?? 0) * (p.weightPct / 100);
    div += (s?.dividendYieldPct ?? 0) * (p.weightPct / 100);
    vol += (s?.riskScore ?? 3) * 5 * (p.weightPct / 100);
  });
  return { expectedReturnPct: Math.round(exp * 10) / 10, dividendYieldPct: Math.round(div * 10) / 10, volatilityPct: Math.round(vol * 10) / 10 };
}

export default function FundBuilderPage() {
  const [answers, setAnswers] = useState<BuilderAnswers>(() => loadLocal<BuilderAnswers>("fund.answers", DEFAULT_ANSWERS));
  const [saved, setSaved] = useState(() => loadLocal<boolean>("fund.saved", false));
  const { show } = useToast();
  const [loading, setLoading] = useState(false);

  const basePlan = useMemo(() => buildAllocation(answers.theme, answers.allocationMethod), [answers.theme, answers.allocationMethod]);
  const plan = useMemo(() => clampExposure(basePlan, answers.maxStockExposurePct, answers.maxSectorExposurePct), [basePlan, answers.maxStockExposurePct, answers.maxSectorExposurePct]);
  const perf = useMemo(() => estimatePerformance(plan), [plan]);
  const [filter, setFilter] = useState("");
  const visiblePlan = useMemo(() => {
    const f = filter.trim().toLowerCase();
    return plan.filter((p) => !f || p.ticker.toLowerCase().includes(f) || p.name.toLowerCase().includes(f));
  }, [plan, filter]);

  // Mock two mutual funds for comparison
  const peerA = { name: "ABL Stock Fund", expectedReturnPct: 14.2, volatilityPct: 13.1, dividendYieldPct: 4.1 };
  const peerB = { name: "UBL Equity Fund", expectedReturnPct: 16.5, volatilityPct: 15.4, dividendYieldPct: 3.6 };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">DIY Mutual Fund Creator</h1>
          <p className="text-sm text-muted-foreground">Choose a Risk Profile, set constraints, pick an allocation method, and compare performance.</p>
        </div>
        {saved ? <Badge variant="secondary">Saved</Badge> : null}
      </div>

      <Card className="border-primary/30">
        <CardHeader>
          <CardTitle>1. Theme</CardTitle>
          <CardDescription>Select a focus for your fund.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-medium">Theme</label>
          <select
            className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm sm:col-span-2"
            value={answers.theme}
            onChange={(e) => setAnswers((p) => ({ ...p, theme: e.target.value as Theme }))}
          >
            <option value="balanced">Balanced</option>
            <option value="dividend">Dividend</option>
            <option value="growth">Growth</option>
            <option value="tech">Tech</option>
            <option value="cement">Cement</option>
          </select>
        </CardContent>
      </Card>

      <Card className="border-accent/30">
        <CardHeader>
          <CardTitle>2. Constraints</CardTitle>
          <CardDescription>Targets and risk constraints for your fund.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Target annual return (%)</label>
            <Input inputMode="numeric" value={answers.targetReturnPct} onChange={(e) => setAnswers((p) => ({ ...p, targetReturnPct: Number(e.target.value || 0) }))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Max per-stock exposure (%)</label>
            <Input inputMode="numeric" value={answers.maxStockExposurePct} onChange={(e) => setAnswers((p) => ({ ...p, maxStockExposurePct: Number(e.target.value || 0) }))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Max per-sector exposure (%)</label>
            <Input inputMode="numeric" value={answers.maxSectorExposurePct} onChange={(e) => setAnswers((p) => ({ ...p, maxSectorExposurePct: Number(e.target.value || 0) }))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Monthly contribution (Rs.)</label>
            <Input inputMode="numeric" value={answers.monthlyContribution} onChange={(e) => setAnswers((p) => ({ ...p, monthlyContribution: Number(e.target.value || 0) }))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Rebalance frequency</label>
            <select
              className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
              value={answers.rebalanceFreq}
              onChange={(e) => setAnswers((p) => ({ ...p, rebalanceFreq: e.target.value as BuilderAnswers["rebalanceFreq"] }))}
            >
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="semiannual">Semi‑annual</option>
              <option value="annual">Annual</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/30">
        <CardHeader>
          <CardTitle>3. Allocation Method</CardTitle>
          <CardDescription>Choose how to distribute weights across holdings.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-medium">Method</label>
          <select
            className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm sm:col-span-2"
            value={answers.allocationMethod}
            onChange={(e) => setAnswers((p) => ({ ...p, allocationMethod: e.target.value as AllocationMethod }))}
          >
            <option value="equal">Equal‑weight</option>
            <option value="risk_adjusted">Risk‑adjusted</option>
            <option value="return_optimized">Return‑optimized</option>
          </select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>4. Proposed Holdings</CardTitle>
          <CardDescription>Auto‑generated plan based on your selections.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-end">
            <Input placeholder="Filter (e.g., SYS)" value={filter} onChange={(e) => setFilter(e.target.value)} className="w-[200px]" />
          </div>
          <div className="grid gap-2">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between rounded-md border bg-card px-3 py-2">
                    <div className="flex items-center gap-3"><Skeleton className="h-4 w-10" /><Skeleton className="h-4 w-40" /></div>
                    <Skeleton className="h-4 w-10" />
                  </div>
                ))
              : visiblePlan.map((h) => (
                  <div key={h.ticker} className="flex items-center justify-between rounded-md border bg-card px-3 py-2">
                    <div className="flex items-center gap-3">
                      <div className="font-medium">{h.ticker}</div>
                      <div className="text-sm text-muted-foreground">{h.name} • {h.sector}</div>
                    </div>
                    <div className="text-sm font-medium">{h.weightPct}%</div>
                  </div>
                ))}
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" onClick={() => { setAnswers(DEFAULT_ANSWERS); saveLocal("fund.answers", DEFAULT_ANSWERS); show("Inputs reset"); }}>Reset</Button>
            <Button onClick={() => { setSaved(true); saveLocal("fund.saved", true); saveLocal("fund.answers", answers); show("Fund saved (local)"); }}>Save Fund</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>5. Performance Comparison</CardTitle>
          <CardDescription>Compare your DIY fund vs. top mutual funds.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-md border p-3">
            <div className="text-sm text-muted-foreground">Your DIY Fund</div>
            <div className="mt-1 text-2xl font-semibold">{perf.expectedReturnPct}%</div>
            <div className="text-xs text-muted-foreground">Expected annual return</div>
            <Separator className="my-3" />
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <div className="text-muted-foreground">Dividend yield</div>
                <div className="font-medium">{perf.dividendYieldPct}%</div>
              </div>
              <div>
                <div className="text-muted-foreground">Volatility</div>
                <div className="font-medium">{perf.volatilityPct}%</div>
              </div>
            </div>
          </div>
          {[peerA, peerB].map((p) => (
            <div key={p.name} className="rounded-md border p-3">
              <div className="text-sm text-muted-foreground">{p.name}</div>
              <div className="mt-1 text-2xl font-semibold">{p.expectedReturnPct}%</div>
              <div className="text-xs text-muted-foreground">Historical annual return</div>
              <Separator className="my-3" />
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <div className="text-muted-foreground">Dividend yield</div>
                  <div className="font-medium">{p.dividendYieldPct}%</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Volatility</div>
                  <div className="font-medium">{p.volatilityPct}%</div>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}


