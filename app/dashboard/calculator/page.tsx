"use client";
import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

type AllocationMethod = "equal" | "ai_optimized";

type Stock = { ticker: string; name: string; price: number; expectedReturnPct: number };

// Demo subset representing KSE-100 sample with static prices for exact-share calc
const UNIVERSE: Stock[] = [
  { ticker: "OGDC", name: "Oil & Gas Dev.", price: 98.1, expectedReturnPct: 12 },
  { ticker: "HBL", name: "Habib Bank", price: 84.4, expectedReturnPct: 11 },
  { ticker: "LUCK", name: "Lucky Cement", price: 556.5, expectedReturnPct: 16 },
  { ticker: "SYS", name: "Systems Ltd.", price: 742.0, expectedReturnPct: 22 },
  { ticker: "ENGRO", name: "Engro Corp.", price: 310.0, expectedReturnPct: 14 },
  { ticker: "PSO", name: "Pakistan State Oil", price: 175.3, expectedReturnPct: 12 },
  { ticker: "FFC", name: "Fauji Fert.", price: 120.8, expectedReturnPct: 13 },
  { ticker: "TRG", name: "TRG Pakistan", price: 92.7, expectedReturnPct: 18 },
];

interface PlanRow {
  ticker: string;
  name: string;
  price: number;
  weightPct: number;
  allocRs: number;
  shares: number;
  costRs: number;
}

function buildWeights(method: AllocationMethod, universe: Stock[]): Array<{ ticker: string; weightPct: number }> {
  if (method === "equal") {
    const w = Math.round((100 / universe.length) * 100) / 100;
    return universe.map((s) => ({ ticker: s.ticker, weightPct: w }));
  }
  // ai_optimized: tilt toward expectedReturnPct
  const raw = universe.map((s) => ({ t: s.ticker, w: Math.max(0.5, (s.expectedReturnPct - 10) / 10) }));
  const total = raw.reduce((a, x) => a + x.w, 0);
  return raw.map((x) => ({ ticker: x.t, weightPct: Math.round(((x.w / total) * 100) * 100) / 100 }));
}

export default function SmartCalculatorPage() {
  const [amount, setAmount] = useState<number>(200000);
  const [method, setMethod] = useState<AllocationMethod>("equal");

  const weights = useMemo(() => buildWeights(method, UNIVERSE), [method]);

  const plan = useMemo<PlanRow[]>(() => {
    const rows: PlanRow[] = [];
    let used = 0;
    for (const s of UNIVERSE) {
      const weight = weights.find((w) => w.ticker === s.ticker)?.weightPct ?? 0;
      const alloc = (amount * weight) / 100;
      const shares = Math.floor(alloc / s.price);
      const cost = shares * s.price;
      used += cost;
      rows.push({ ticker: s.ticker, name: s.name, price: s.price, weightPct: Math.round(weight * 100) / 100, allocRs: Math.round(alloc * 100) / 100, shares, costRs: Math.round(cost * 100) / 100 });
    }
    return rows;
  }, [amount, weights]);

  const totals = useMemo(() => {
    const cost = plan.reduce((a, r) => a + r.costRs, 0);
    const leftover = Math.round((amount - cost) * 100) / 100;
    return { cost: Math.round(cost * 100) / 100, leftover };
  }, [plan, amount]);

  function exportCsv() {
    const header = ["Ticker", "Name", "Price", "Weight%", "AllocRs", "Shares", "CostRs"].join(",");
    const lines = plan.map((r) => [r.ticker, r.name, r.price, r.weightPct, r.allocRs, r.shares, r.costRs].join(","));
    const csv = `${header}\n${lines.join("\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "smart-calculator.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Smart Investment Calculator</h1>
          <p className="text-sm text-muted-foreground">Exact share quantities based on your budget and allocation method.</p>
        </div>
      </div>

      <Card className="border-primary/30">
        <CardHeader>
          <CardTitle>Inputs</CardTitle>
          <CardDescription>Choose your investable amount and allocation style.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <label className="text-sm font-medium">Investable amount (Rs.)</label>
            <Input inputMode="numeric" value={amount} onChange={(e) => setAmount(Number(e.target.value || 0))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Allocation method</label>
            <select
              className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
              value={method}
              onChange={(e) => setMethod(e.target.value as AllocationMethod)}
            >
              <option value="equal">KSE‑100 (sample) equal‑weight</option>
              <option value="ai_optimized">AI‑optimized (tilt to expected return)</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button className="w-full" onClick={exportCsv}>Export CSV</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Plan</CardTitle>
          <CardDescription>Exact share quantities and leftover cash</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr className="border-b">
                  <th className="py-2 pr-2">Ticker</th>
                  <th className="py-2 pr-2">Name</th>
                  <th className="py-2 pr-2 text-right">Price</th>
                  <th className="py-2 pr-2 text-right">Weight %</th>
                  <th className="py-2 pr-2 text-right">Alloc (Rs.)</th>
                  <th className="py-2 pr-2 text-right">Shares</th>
                  <th className="py-2 pr-2 text-right">Cost (Rs.)</th>
                </tr>
              </thead>
              <tbody>
                {plan.map((r) => (
                  <tr key={r.ticker} className="border-b last:border-0">
                    <td className="py-2 pr-2 font-medium">{r.ticker}</td>
                    <td className="py-2 pr-2 text-muted-foreground">{r.name}</td>
                    <td className="py-2 pr-2 text-right">{r.price.toFixed(2)}</td>
                    <td className="py-2 pr-2 text-right">{r.weightPct.toFixed(2)}</td>
                    <td className="py-2 pr-2 text-right">{r.allocRs.toFixed(2)}</td>
                    <td className="py-2 pr-2 text-right">{r.shares}</td>
                    <td className="py-2 pr-2 text-right">{r.costRs.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Separator className="my-4" />
          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <div className="text-muted-foreground">Total cost</div>
              <div className="text-lg font-semibold">{totals.cost.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Leftover cash</div>
              <div className="text-lg font-semibold">{totals.leftover.toFixed(2)}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


