"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowUpRight, DollarSign, Users, Package, Activity, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";

export default function DashboardPage() {
  const [query, setQuery] = useState("");
  const [showCenter, setShowCenter] = useState(false);
  const [loading, setLoading] = useState(false);
  const { show } = useToast();
  const [mounted, setMounted] = useState(false);
  const [bucket, setBucket] = useState(0);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    setBucket(Math.floor(Date.now() / 60000));
  }, []);
  const [orders] = useState([
    { id: "#1024", customer: "Alice Johnson", total: "$245.00", status: "Paid" },
    { id: "#1023", customer: "Bob Smith", total: "$99.00", status: "Pending" },
    { id: "#1022", customer: "Charlie Young", total: "$560.00", status: "Paid" },
  ]);

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) =>
      [o.id, o.customer, o.total, o.status].some((v) => v.toLowerCase().includes(q))
    );
  }, [orders, query]);

  function handleExport() {
    setLoading(true);
    const header = ["id", "customer", "total", "status"];
    const rows = filteredOrders.map((o) => [o.id, o.customer, o.total, o.status]);
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orders.csv";
    a.click();
    URL.revokeObjectURL(url);
    setTimeout(() => setLoading(false), 600);
    show("Exported orders.csv");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Overview</h1>
          <p className="text-sm text-muted-foreground">Key metrics for your store today.</p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            className="w-[200px] lg:w-[320px]"
          />
          <div className="relative">
            <button
              aria-label="Inbox"
              className="inline-flex items-center gap-2 rounded-lg border bg-secondary px-3 py-2 text-sm shadow-sm hover:bg-accent hover:text-accent-foreground"
              onClick={() => setShowCenter((v) => !v)}
            >
              <Bell className="h-4 w-4" />
              <span className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[var(--Red-100,#fd3549)] text-[10px] text-white">4</span>
            </button>
            {showCenter && (
              <div className="absolute right-0 z-10 mt-2 w-80 rounded-lg border bg-popover text-popover-foreground shadow">
                <div className="px-3 py-2 text-sm font-medium">Inbox</div>
                <div className="px-3 pb-2 text-xs text-muted-foreground">Latest</div>
                <div className="max-h-64 divide-y overflow-auto">
                  <div className="px-3 py-2 text-sm">Dividend alert: FFC announced interim payout.</div>
                  <div className="px-3 py-2 text-sm">Price alert: SYS +3.0% intraday.</div>
                  <div className="px-3 py-2 text-sm">Rebalance: DIY Fund hit drift threshold.</div>
                  <div className="px-3 py-2 text-sm">Daily market summary is ready.</div>
                </div>
                <div className="flex gap-2 px-3 py-2">
                  <Button size="sm" variant="secondary" className="flex-1" onClick={() => setShowCenter(false)}>
                    Close
                  </Button>
                  <Button size="sm" className="flex-1" onClick={() => { setShowCenter(false); router.push("/dashboard/notifications"); }}>
                    View all
                  </Button>
                </div>
              </div>
            )}
          </div>
          <Button onClick={handleExport} disabled={loading} className={cn(loading && "opacity-70")}>{loading ? "Exporting..." : "Export"}</Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Portfolio Value" value={formatCurrency(3250000)} delta="+1.8%" series={mounted ? generateSpark(bucket, 24, 0.8) : []} icon={DollarSign} primary />
        <KpiCard title="Daily P/L" value={formatCurrency(58640)} delta="+0.9%" series={mounted ? generateSpark(bucket + 1, 24, 1.2) : []} icon={Activity} />
        <KpiCard title="Cash" value={formatCurrency(450000)} delta="—" series={mounted ? generateSpark(bucket + 2, 24, 0.3) : []} icon={Package} primary />
        <KpiCard title="Signals" value={"12"} delta="3 new" series={mounted ? generateSpark(bucket + 3, 24, 1.6) : []} icon={Users} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Equity Curve</CardTitle>
            <CardDescription>Last 30 sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48 w-full">{mounted && <Sparkline series={generateLine(bucket, 30)} />}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Sector Performance</CardTitle>
            <CardDescription>Today vs. prior close</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48 w-full">{mounted && <Bars data={generateSectors(bucket)} />}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Top Movers</CardTitle>
            <CardDescription>Largest absolute moves</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {mounted && generateMovers(bucket).map((m) => (
              <div key={m.ticker} className="flex items-center justify-between">
                <span className="font-medium">{m.ticker}</span>
                <span className={cn(m.change >= 0 ? "text-primary" : "text-destructive")}>{m.change.toFixed(1)}%</span>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Activity</CardTitle>
            <CardDescription>Recent notifications</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            {mounted && [
              "Rebalance suggestion available for DIY Fund",
              "Portfolio value hit new 30-day high",
              "Dividend alert: FFC announced payout",
              "Price alert: SYS +3% intraday",
            ].map((t, i) => (
              <div key={i} className="flex items-center justify-between rounded-md border px-3 py-2">
              <div className="font-medium">{t}</div>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Separator />

      <div className="text-xs text-muted-foreground">designed by Hasnain Ayaz & Team Demo overview. Data simulated deterministically for SSR safety.</div>
    </div>
  );
}

function KpiCard({ title, value, delta, series, icon: Icon, primary = false }: { title: string; value: string; delta: string; series: number[]; icon: React.ComponentType<{ className?: string }>; primary?: boolean }) {
  return (
    <Card className={cn("overflow-hidden shadow-sm border hover:shadow-md hover:-translate-y-0.5 transition-all duration-200", primary ? "bg-primary/15 border-primary/40" : "bg-accent/15 border-accent/40") }>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2"><Icon className="h-4 w-4" />{title}</CardTitle>
        <span className="text-xs text-muted-foreground">{delta}</span>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="mt-2 h-10">{series.length ? <Sparkline series={series} /> : null}</div>
      </CardContent>
    </Card>
  );
}

function formatCurrency(n: number) {
  try {
    return new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(n);
  } catch {
    return `PKR ${n.toLocaleString()}`;
  }
}

function generateSpark(seed: number, points: number, vol = 1) {
  const arr: number[] = [];
  for (let i = 0; i < points; i++) {
    const v = Math.sin((seed + i) * 0.7) * 4 * vol + Math.cos((seed + i) * 0.33) * 2 * vol + i * 0.1;
    arr.push(v);
  }
  return arr;
}

function generateLine(seed: number, points: number) {
  const base = 100;
  let val = base;
  const out: number[] = [];
  for (let i = 0; i < points; i++) {
    const drift = Math.sin((seed + i) * 0.25) * 0.8 + Math.cos((seed + i) * 0.13) * 0.4;
    val += drift;
    out.push(val);
  }
  return out;
}

function generateSectors(seed: number) {
  const names = ["Energy", "Financials", "Cement", "Tech", "Fertilizers", "Textiles", "Pharma", "Utilities"];
  return names.map((n, i) => ({ name: n, value: Math.round((Math.sin(seed * 0.3 + i) * 3 + Math.cos(seed * 0.17 + i) * 2) * 10) / 10 }));
}

function generateMovers(seed: number) {
  const list = ["OGDC", "HBL", "LUCK", "SYS", "FFC", "PSO", "ENGRO", "TRG"];
  const arr = list.map((t, i) => ({ ticker: t, change: Math.round((Math.sin(seed * 0.5 + i) * 6 + Math.cos(seed * 0.21 + i) * 4) * 10) / 10 }));
  return arr.sort((a, b) => Math.abs(b.change) - Math.abs(a.change)).slice(0, 6);
}

function Sparkline({ series }: { series: number[] }) {
  if (!series.length) return null;
  const w = 240; const h = 40;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const points = series.map((v, i) => {
    const x = (i / (series.length - 1)) * w;
    const y = h - ((v - min) / Math.max(1e-6, max - min)) * h;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full">
      <polyline fill="none" stroke="currentColor" strokeWidth="2" points={points} className="text-primary" />
    </svg>
  );
}

function Bars({ data }: { data: { name: string; value: number }[] }) {
  if (!data.length) return null;
  const max = Math.max(...data.map((d) => Math.abs(d.value)));
  return (
    <div className="grid grid-cols-1 gap-2">
      {data.map((d) => (
        <div key={d.name} className="flex items-center gap-2">
          <div className="w-28 text-xs text-muted-foreground">{d.name}</div>
          <div className="relative h-2 flex-1 rounded bg-muted">
            <div
              className={cn("absolute left-1/2 top-0 h-full -translate-x-1/2 rounded", d.value >= 0 ? "bg-primary" : "bg-destructive")}
              style={{ width: `${(Math.abs(d.value) / Math.max(1e-6, max)) * 100}%` }}
            />
          </div>
          <div className={cn("w-12 text-right text-xs", d.value >= 0 ? "text-primary" : "text-destructive")}>{d.value.toFixed(1)}%</div>
        </div>
      ))}
    </div>
  );
}


