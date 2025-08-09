"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const items = [
  "Dividend alert: FFC announced interim payout.",
  "Price alert: SYS +3.0% intraday.",
  "Rebalance: DIY Fund hit drift threshold.",
  "Daily market summary is ready.",
  "Watchlist: ENGRO crossed 52-week average volume.",
  "Portfolio: Cash allocation > 10% target.",
];

export default function NotificationsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>All Notifications</CardTitle>
        <CardDescription>Recent alerts and updates</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2 text-sm">
        {items.map((t, i) => (
          <div key={i} className="rounded-md border px-3 py-2">{t}</div>
        ))}
      </CardContent>
    </Card>
  );
}


