"use client";
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { loadLocal, saveLocal } from "@/lib/storage";

type RiskLevel = "low" | "medium" | "high";
type Objective = "income" | "growth";
type Liquidity = "low" | "medium" | "high";

interface Answers {
  age: number | "";
  investableAmount: number | "";
  risk: RiskLevel;
  horizonYears: number | "";
  objective: Objective;
  liquidity: Liquidity;
}

const initialAnswers: Answers = {
  age: "",
  investableAmount: "",
  risk: "medium",
  horizonYears: 3,
  objective: "growth",
  liquidity: "medium",
};

interface HoldingRec {
  ticker: string;
  name: string;
  allocationPct: number;
  priority: "buy" | "hold" | "avoid";
  rationale: string;
}

const UNIVERSE: Array<{ ticker: string; name: string; profile: Objective | "blend"; risk: RiskLevel }> = [
  { ticker: "OGDC", name: "Oil & Gas Dev.", profile: "income", risk: "medium" },
  { ticker: "HBL", name: "Habib Bank", profile: "income", risk: "medium" },
  { ticker: "LUCK", name: "Lucky Cement", profile: "growth", risk: "medium" },
  { ticker: "SYS", name: "Systems Ltd.", profile: "growth", risk: "high" },
  { ticker: "PSO", name: "Pakistan State Oil", profile: "income", risk: "medium" },
  { ticker: "ENGRO", name: "Engro Corp.", profile: "blend", risk: "low" },
  { ticker: "TRG", name: "TRG Pakistan", profile: "growth", risk: "high" },
  { ticker: "FFC", name: "Fauji Fert.", profile: "income", risk: "low" },
];

function makeRecommendation(ans: Answers): { holdings: HoldingRec[]; confidence: number; notes: string } {
  const riskBias = ans.risk === "high" ? 1 : ans.risk === "medium" ? 0 : -1;
  const objBias = ans.objective === "growth" ? 1 : -1;
  const horizonBias = (Number(ans.horizonYears || 0) >= 3 ? 1 : 0) + (Number(ans.horizonYears || 0) >= 5 ? 1 : 0);
  const liquidityBias = ans.liquidity === "low" ? 1 : ans.liquidity === "medium" ? 0 : -1;

  const scored = UNIVERSE.map((s) => {
    let score = 0;
    if (s.profile === "growth") score += objBias * 2;
    if (s.profile === "income") score -= objBias * 2;
    if (s.profile === "blend") score += 1;
    if (s.risk === "high") score += riskBias * 2 + horizonBias;
    if (s.risk === "low") score -= riskBias;
    score += liquidityBias;
    return { stock: s, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  const minScore = Math.min(...scored.map((x) => x.score));
  const shifted = scored.map((x) => ({ stock: x.stock, w: x.score - minScore + 1 }));
  const total = shifted.reduce((acc, x) => acc + x.w, 0);
  const holdings: HoldingRec[] = shifted.map((x, idx) => {
    const pct = Math.round(((x.w / total) * 1000)) / 10;
    const priority: HoldingRec["priority"] = idx < 3 ? "buy" : idx < 5 ? "hold" : "avoid";
    const rationale = x.stock.profile === "income" ? "Stable cashflows, dividend support" : x.stock.profile === "growth" ? "Earnings momentum and sector growth" : "Balanced profile across cycles";
    return { ticker: x.stock.ticker, name: x.stock.name, allocationPct: pct, priority, rationale };
  });

  const confidence = Math.min(95, 60 + riskBias * 5 + horizonBias * 10 + (ans.objective === "growth" ? 5 : 0));
  const notes = ans.objective === "income" ?
    "Bias towards dividend-paying, lower volatility names given your income objective." :
    "Heavier tilt to growth sectors given your return objective and horizon.";

  return { holdings, confidence, notes };
}

export default function AdvisorPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [ans, setAns] = useState<Answers>(() => loadLocal<Answers>("advisor.answers", initialAnswers));

  // persist answers
  useEffect(() => { saveLocal("advisor.answers", ans); }, [ans]);

  const result = useMemo(() => (step === 2 ? makeRecommendation(ans) : null), [step, ans]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Investment Advisor</h1>
          <p className="text-sm text-muted-foreground">Answer a few questions to get a custom mini‑portfolio.</p>
        </div>
        <Badge variant="secondary">Step {step} of 2</Badge>
      </div>

      {step === 1 ? (
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle>Investor Profile</CardTitle>
            <CardDescription>6 quick questions about your goals and constraints.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Age</label>
              <Input
                inputMode="numeric"
                placeholder="e.g. 30"
                value={ans.age}
                onChange={(e) => setAns((p) => ({ ...p, age: Number(e.target.value || 0) || "" }))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Investable Amount (Rs.)</label>
              <Input
                inputMode="numeric"
                placeholder="e.g. 200000"
                value={ans.investableAmount}
                onChange={(e) => setAns((p) => ({ ...p, investableAmount: Number(e.target.value || 0) || "" }))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Risk Tolerance</label>
              <select
                className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                value={ans.risk}
                onChange={(e) => setAns((p) => ({ ...p, risk: e.target.value as RiskLevel }))}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Horizon (years)</label>
              <Input
                inputMode="numeric"
                placeholder="e.g. 5"
                value={ans.horizonYears}
                onChange={(e) => setAns((p) => ({ ...p, horizonYears: Number(e.target.value || 0) || "" }))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Primary Objective</label>
              <select
                className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                value={ans.objective}
                onChange={(e) => setAns((p) => ({ ...p, objective: e.target.value as Objective }))}
              >
                <option value="income">Income</option>
                <option value="growth">Growth</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Liquidity Needs</label>
              <select
                className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                value={ans.liquidity}
                onChange={(e) => setAns((p) => ({ ...p, liquidity: e.target.value as Liquidity }))}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex items-center justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setAns(initialAnswers)}>Reset</Button>
              <Button onClick={() => setStep(2)} disabled={!ans.investableAmount || !ans.horizonYears || !ans.age}>Get recommendation</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-accent/30">
          <CardHeader>
            <CardTitle>Suggested Mini‑Portfolio</CardTitle>
            <CardDescription>
              Based on your inputs: {ans.risk.toUpperCase()} risk, {ans.horizonYears}y horizon, {ans.objective} objective.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {result && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Badge variant="secondary">Confidence: {result.confidence}%</Badge>
                  <span className="text-muted-foreground">{result.notes}</span>
                </div>
                <Separator />
                <div className="grid gap-3">
                  {result.holdings.map((h) => (
                    <div key={h.ticker} className="flex items-center justify-between rounded-md border bg-card px-3 py-2">
                      <div className="flex items-center gap-3">
                        <div className="font-medium">{h.ticker}</div>
                        <div className="text-sm text-muted-foreground">{h.name}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={h.priority === "buy" ? "default" : h.priority === "hold" ? "secondary" : "outline"}>{h.priority}</Badge>
                        <div className="text-sm font-medium">{h.allocationPct}%</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-xs text-muted-foreground">Rationale preview: {result.holdings[0]?.rationale}</div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
                  <Button>Accept</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}


