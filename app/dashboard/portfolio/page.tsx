"use client";
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { loadLocal, saveLocal } from "@/lib/storage";
import { Skeleton } from "@/components/ui/skeleton";

type Holding = {
  ticker: string;
  quantity: number;
  avgCost: number;
  price: number;
};

type Trade = {
  id: string;
  ticker: string;
  side: "BUY" | "SELL";
  quantity: number;
  price: number;
  date: string; // ISO
};

type Row = Holding & { value: number; cost: number; pnl: number; pnlPct: number };

const INITIAL_HOLDINGS: Holding[] = [
  { ticker: "OGDC", quantity: 120, avgCost: 92.5, price: 98.1 },
  { ticker: "HBL", quantity: 60, avgCost: 83.0, price: 84.4 },
  { ticker: "LUCK", quantity: 25, avgCost: 540.0, price: 556.5 },
  { ticker: "SYS", quantity: 15, avgCost: 730.0, price: 742.0 },
];

const INITIAL_TRADES: Trade[] = [
  { id: "T-001", ticker: "OGDC", side: "BUY", quantity: 100, price: 90.0, date: "2024-06-01" },
  { id: "T-002", ticker: "HBL", side: "BUY", quantity: 60, price: 83.0, date: "2024-06-03" },
  { id: "T-003", ticker: "LUCK", side: "BUY", quantity: 25, price: 540.0, date: "2024-06-10" },
  { id: "T-004", ticker: "OGDC", side: "BUY", quantity: 20, price: 100.0, date: "2024-07-12" },
  { id: "T-005", ticker: "SYS", side: "BUY", quantity: 15, price: 730.0, date: "2024-07-18" },
];

export default function PortfolioPage() {
  const [holdings, setHoldings] = useState<Holding[]>(() => loadLocal<Holding[]>("portfolio.holdings", INITIAL_HOLDINGS));
  const [trades, setTrades] = useState<Trade[]>(() => loadLocal<Trade[]>("portfolio.trades", INITIAL_TRADES));
  const [adding, setAdding] = useState<Holding>({ ticker: "", quantity: 0, avgCost: 0, price: 0 });
  const { show } = useToast();
  const [loading, setLoading] = useState(false);

  // persist on change
  useEffect(() => { saveLocal("portfolio.holdings", holdings); }, [holdings]);
  useEffect(() => { saveLocal("portfolio.trades", trades); }, [trades]);

  const rows = useMemo<Row[]>(() => {
    return holdings.map((h) => {
      const value = h.quantity * h.price;
      const cost = h.quantity * h.avgCost;
      const pnl = value - cost;
      const pnlPct = cost ? (pnl / cost) * 100 : 0;
      return { ...h, value, cost, pnl, pnlPct };
    });
  }, [holdings]);

  const [sort, setSort] = useState<{ key: keyof Row; dir: "asc" | "desc" }>({ key: "ticker", dir: "asc" });
  const [filter, setFilter] = useState<string>("");

  const visibleRows = useMemo(() => {
    const f = filter.trim().toLowerCase();
    let arr = rows.filter((r) => !f || r.ticker.toLowerCase().includes(f) || String(r.quantity).includes(f));
    arr.sort((a: any, b: any) => {
      const k = sort.key as any;
      const av = a[k];
      const bv = b[k];
      if (typeof av === "number" && typeof bv === "number") return sort.dir === "asc" ? av - bv : bv - av;
      return sort.dir === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    return arr;
  }, [rows, sort, filter]);

  const totals = useMemo(() => {
    const totalValue = rows.reduce((a, r) => a + r.value, 0);
    const totalCost = rows.reduce((a, r) => a + r.cost, 0);
    const totalPnl = totalValue - totalCost;
    const pnlPct = totalCost ? (totalPnl / totalCost) * 100 : 0;
    return { totalValue, totalCost, totalPnl, pnlPct };
  }, [rows]);

  const allocation = useMemo(() => {
    const total = rows.reduce((a, r) => a + r.value, 0);
    const colors = [
      "var(--chart-1)",
      "var(--chart-2)",
      "var(--chart-3)",
      "var(--chart-4)",
      "var(--chart-5)",
    ];
    let start = 0;
    const segments = rows.map((r, i) => {
      const pct = total ? (r.value / total) * 100 : 0;
      const end = start + pct;
      const color = colors[i % colors.length];
      const seg = `${color} ${start.toFixed(2)}% ${end.toFixed(2)}%`;
      start = end;
      return { label: r.ticker, pct, color, seg };
    });
    const gradient = `conic-gradient(${segments.map((s) => s.seg).join(", ")})`;
    return { total, segments, gradient };
  }, [rows]);

  function onImportCsv(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || "");
        const lines = text.split(/\r?\n/).filter(Boolean);
        // Expect header: Ticker,Quantity,AvgCost,Price
        const out: Holding[] = [];
        for (let i = 0; i < lines.length; i++) {
          const cols = lines[i].split(",").map((c) => c.trim());
          if (i === 0 && /ticker/i.test(cols[0])) continue;
          const [ticker, q, avg, p] = cols;
          if (!ticker) continue;
          const quantity = Number(q || 0);
          const avgCost = Number(avg || 0);
          const price = p !== undefined && p !== "" ? Number(p) : avgCost;
          if (!quantity || !avgCost) continue;
          out.push({ ticker: ticker.toUpperCase(), quantity, avgCost, price });
        }
        if (out.length) {
          setHoldings(out);
          show(`Imported ${out.length} holdings from CSV`);
        }
      } catch {
        // ignore
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  }

  function onAdd() {
    if (!adding.ticker || adding.quantity <= 0 || adding.avgCost <= 0) return;
    setHoldings((prev) => {
      const exists = prev.find((h) => h.ticker === adding.ticker.toUpperCase());
      if (exists) {
        // merge position: new avg cost
        const newQty = exists.quantity + adding.quantity;
        const newCost = exists.avgCost * exists.quantity + adding.avgCost * adding.quantity;
        const merged = prev.map((h) =>
          h.ticker === exists.ticker
            ? { ...h, quantity: newQty, avgCost: newCost / newQty, price: adding.price || h.price }
            : h
        );
        return merged;
      }
      return [
        ...prev,
        {
          ticker: adding.ticker.toUpperCase(),
          quantity: adding.quantity,
          avgCost: adding.avgCost,
          price: adding.price || adding.avgCost,
        },
      ];
    });
    setTrades((prev) => [
      ...prev,
      {
        id: `T-${String(prev.length + 1).padStart(3, "0")}`,
        ticker: adding.ticker.toUpperCase(),
        side: "BUY",
        quantity: adding.quantity,
        price: adding.avgCost,
        date: new Date().toISOString().slice(0, 10),
      },
    ]);
    setAdding({ ticker: "", quantity: 0, avgCost: 0, price: 0 });
    show("Position added/merged");
  }

  function onExportCsv() {
    const header = ["Ticker", "Quantity", "AvgCost", "Price"].join(",");
    const rowsCsv = holdings.map((h) => [h.ticker, h.quantity, h.avgCost, h.price].join(",")).join("\n");
    const csv = `${header}\n${rowsCsv}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "holdings.csv";
    a.click();
    URL.revokeObjectURL(url);
    show("Exported holdings.csv");
  }

  function onRefreshPrices() {
    // Deterministic tweak based on ticker char codes and current time bucket (minute) to simulate movement
    setLoading(true);
    const bucket = Math.floor(Date.now() / 60000); // minute bucket
    setTimeout(() => {
      setHoldings((prev) =>
        prev.map((h) => {
          const hash = Array.from(h.ticker).reduce((a, c) => a + c.charCodeAt(0), 0);
          const drift = ((hash + bucket) % 5) - 2; // -2..+2
          const newPrice = Math.max(0.01, Math.round((h.price + drift * 0.5) * 100) / 100);
          return { ...h, price: newPrice };
        })
      );
      setLoading(false);
      show("Prices refreshed");
    }, 500);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Portfolio Tracker</h1>
          <p className="text-sm text-muted-foreground">Import holdings, view P/L and allocations, and manage a simple trade log.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Input type="file" accept=".csv" onChange={onImportCsv} className="w-[220px]" />
          <Input placeholder="Filter (e.g., OGDC)" value={filter} onChange={(e) => setFilter(e.target.value)} className="w-[180px]" />
          <Button onClick={onExportCsv}>Export CSV</Button>
          <Button variant="secondary" onClick={onRefreshPrices}>Refresh prices</Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Positions</CardTitle>
            <CardDescription>Live portfolio valuation and P/L.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-muted-foreground">
                  <tr className="border-b">
                    <th className="sticky left-0 bg-card z-10 py-2 pr-2 cursor-pointer" onClick={() => setSort((s) => ({ key: "ticker" as any, dir: s.dir === "asc" ? "desc" : "asc" }))}>Ticker</th>
                    <th className="py-2 pr-2 text-right cursor-pointer" onClick={() => setSort((s) => ({ key: "quantity" as any, dir: s.dir === "asc" ? "desc" : "asc" }))}>Qty</th>
                    <th className="py-2 pr-2 text-right cursor-pointer" onClick={() => setSort((s) => ({ key: "avgCost" as any, dir: s.dir === "asc" ? "desc" : "asc" }))}>Avg Cost</th>
                    <th className="py-2 pr-2 text-right cursor-pointer" onClick={() => setSort((s) => ({ key: "price" as any, dir: s.dir === "asc" ? "desc" : "asc" }))}>Price</th>
                    <th className="py-2 pr-2 text-right cursor-pointer" onClick={() => setSort((s) => ({ key: "value" as any, dir: s.dir === "asc" ? "desc" : "asc" }))}>Value</th>
                    <th className="py-2 pr-2 text-right cursor-pointer" onClick={() => setSort((s) => ({ key: "pnl" as any, dir: s.dir === "asc" ? "desc" : "asc" }))}>P/L</th>
                    <th className="py-2 pr-2 text-right cursor-pointer" onClick={() => setSort((s) => ({ key: "pnlPct" as any, dir: s.dir === "asc" ? "desc" : "asc" }))}>P/L %</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b last:border-0">
                        <td className="sticky left-0 bg-card z-10 py-2 pr-2"><Skeleton className="h-4 w-16" /></td>
                        <td className="py-2 pr-2 text-right"><Skeleton className="h-4 w-10 ml-auto" /></td>
                        <td className="py-2 pr-2 text-right"><Skeleton className="h-4 w-12 ml-auto" /></td>
                        <td className="py-2 pr-2 text-right"><Skeleton className="h-4 w-12 ml-auto" /></td>
                        <td className="py-2 pr-2 text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
                        <td className="py-2 pr-2 text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
                        <td className="py-2 pr-2 text-right"><Skeleton className="h-4 w-12 ml-auto" /></td>
                      </tr>
                    ))
                  ) : (
                    visibleRows.map((r) => (
                    <tr key={r.ticker} className="border-b last:border-0">
                      <td className="sticky left-0 bg-card z-10 py-2 pr-2 font-medium">{r.ticker}</td>
                      <td className="py-2 pr-2 text-right">{r.quantity}</td>
                      <td className="py-2 pr-2 text-right">{r.avgCost.toFixed(2)}</td>
                      <td className="py-2 pr-2 text-right">{r.price.toFixed(2)}</td>
                      <td className="py-2 pr-2 text-right">{r.value.toFixed(2)}</td>
                      <td className={cn("py-2 pr-2 text-right", r.pnl >= 0 ? "text-primary" : "text-destructive")}>{r.pnl.toFixed(2)}</td>
                      <td className={cn("py-2 pr-2 text-right", r.pnlPct >= 0 ? "text-primary" : "text-destructive")}>{r.pnlPct.toFixed(2)}%</td>
                    </tr>
                  )))
                  }
                </tbody>
              </table>
            </div>
            <Separator className="my-4" />
            <div className="grid gap-4 sm:grid-cols-3 text-sm">
              <div>
                <div className="text-muted-foreground">Portfolio value</div>
                <div className="text-lg font-semibold">{totals.totalValue.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Total P/L</div>
                <div className={cn("text-lg font-semibold", totals.totalPnl >= 0 ? "text-primary" : "text-destructive")}>{totals.totalPnl.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-muted-foreground">P/L %</div>
                <div className={cn("text-lg font-semibold", totals.pnlPct >= 0 ? "text-primary" : "text-destructive")}>{totals.pnlPct.toFixed(2)}%</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Allocation</CardTitle>
            <CardDescription>Value-based weights by ticker.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              {loading ? (
                <div className="h-36 w-36 shrink-0 rounded-full border">
                  <Skeleton className="h-full w-full rounded-full" />
                </div>
              ) : (
                <div className="h-36 w-36 shrink-0 rounded-full border" style={{ backgroundImage: allocation.gradient }} />
              )}
              <div className="grid gap-2 text-sm">
                {allocation.segments.map((s) => (
                  <div key={s.label} className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm border" style={{ backgroundColor: s.color as string }} />
                    <span className="min-w-10 font-medium">{s.label}</span>
                    <span className="text-muted-foreground">{s.pct.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Add Position</CardTitle>
            <CardDescription>Quickly add or merge a holding.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-4">
              <Input placeholder="Ticker" value={adding.ticker} onChange={(e) => setAdding((p) => ({ ...p, ticker: e.target.value }))} />
              <Input inputMode="numeric" placeholder="Qty" value={adding.quantity || ""} onChange={(e) => setAdding((p) => ({ ...p, quantity: Number(e.target.value || 0) }))} />
              <Input inputMode="numeric" placeholder="Avg Cost" value={adding.avgCost || ""} onChange={(e) => setAdding((p) => ({ ...p, avgCost: Number(e.target.value || 0) }))} />
              <Input inputMode="numeric" placeholder="Price (opt)" value={adding.price || ""} onChange={(e) => setAdding((p) => ({ ...p, price: Number(e.target.value || 0) }))} />
            </div>
            <div className="mt-3 flex justify-end">
              <Button onClick={onAdd}>Add / Merge</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Trade Ledger</CardTitle>
            <CardDescription>Recent transactions.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 text-sm">
              {trades.slice(-6).reverse().map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-md border px-3 py-2">
                  <div className="flex items-center gap-3">
                    <span className={cn("rounded px-2 py-0.5 text-xs font-medium", t.side === "BUY" ? "bg-primary/15 text-primary" : "bg-accent/15 text-accent")}>{t.side}</span>
                    <span className="font-medium">{t.ticker}</span>
                    <span className="text-muted-foreground">{t.quantity} @ {t.price.toFixed(2)}</span>
                  </div>
                  <div className="text-muted-foreground">{t.date}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


