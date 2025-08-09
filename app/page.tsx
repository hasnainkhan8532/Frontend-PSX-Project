"use client";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { imgLogo1 } from "@/lib/figma-assets";
import { buttonVariants } from "@/components/ui/button";
import { Bot, LineChart, PieChart, MessageCircle, ActivitySquare, Calculator, ArrowRight, ShieldCheck } from "lucide-react";

export default function Home() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <main className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative isolate px-6 py-16 sm:py-24 overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-30">
          <Image src="/hero.jpg" alt="hero" fill priority sizes="100vw" className="object-cover" />
        </div>
        <div className="mx-auto max-w-5xl text-center">
          <div className="mx-auto mb-6 h-12 w-48 relative">
            <Image src={imgLogo1} alt="MunafaAI" fill sizes="192px" className={cn("object-contain transition-opacity", mounted ? "opacity-100" : "opacity-0")} />
          </div>
          <h1 className={cn("text-3xl sm:text-4xl font-semibold tracking-tight", mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1")}>MunafaAI — AI‑PSX Consultant</h1>
          <p className="mt-3 text-sm text-muted-foreground">Build, track and improve your PSX portfolio with AI — free, transparent, and actionable.</p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link href="/register" className={cn(buttonVariants({ variant: "default" }), "gap-2")}>
              Create account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="#features" className={cn(buttonVariants({ variant: "secondary" }))}>Explore features</Link>
          </div>
          <div className={cn("mx-auto mt-12 grid max-w-5xl grid-cols-1 items-center gap-8 sm:grid-cols-2", mounted ? "opacity-100" : "opacity-0")}>
            <div className="rounded-xl border bg-card p-6 text-left shadow-sm">
              <h3 className="text-xl font-semibold">Why Munafa?</h3>
              <ul className="mt-3 space-y-2 text-base text-muted-foreground">
                <li className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-primary" /> Transparent, explainable AI decisions</li>
                <li className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-primary" /> Exact quantities, clear P/L</li>
              </ul>
            </div>
            <div className="relative h-64 w-full overflow-hidden rounded-xl">
              <Image src="/hero.jpg" alt="dashboard" fill sizes="480px" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-10">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-xl font-semibold tracking-tight">Everything you need for PSX investing</h2>
          <p className="text-sm text-muted-foreground">Six modules. One clean workflow.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard icon={Bot} title="AI Investment Advisor" href="/dashboard/advisor" desc="Answer a few questions to get a custom mini‑portfolio with allocations and reasoning." />
            <FeatureCard icon={LineChart} title="DIY Mutual Fund Creator" href="/dashboard/fund" desc="Create your own fund, set constraints, and compare against top mutual funds." />
            <FeatureCard icon={PieChart} title="Portfolio Tracker & P/L" href="/dashboard/portfolio" desc="Import holdings, view live P/L, allocation pie, and a simple trade ledger." />
            <FeatureCard icon={MessageCircle} title="AI Chatbot" href="/dashboard/chat" desc="Ask anything — from dividend income targets to share counts and sector moves." />
            <FeatureCard icon={ActivitySquare} title="Market Insights & Alerts" href="/dashboard/insights" desc="Daily summary, sector heatmap, and targeted alerts to stay on top of PSX." />
            <FeatureCard icon={Calculator} title="Smart Investment Calculator" href="/dashboard/calculator" desc="Exact share quantities for a budget using equal‑weight or AI‑tilted allocation." />
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="px-6 py-10">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 rounded-xl border bg-card p-6 text-center shadow-sm sm:grid-cols-4">
          <div>
            <div className="text-2xl font-semibold">10k+</div>
            <div className="text-xs text-muted-foreground">Recommendations</div>
          </div>
          <div>
            <div className="text-2xl font-semibold">5k+</div>
            <div className="text-xs text-muted-foreground">DIY Funds created</div>
          </div>
          <div>
            <div className="text-2xl font-semibold">20k+</div>
            <div className="text-xs text-muted-foreground">Holdings tracked</div>
          </div>
          <div>
            <div className="text-2xl font-semibold">24/7</div>
            <div className="text-xs text-muted-foreground">Insights & Alerts</div>
          </div>
        </div>
      </section>

      {/* Feature spotlights */}
      <section className="px-6 py-10">
        <div className="mx-auto max-w-6xl space-y-8">
          <Spotlight
            title="Build a personal 'mutual fund'"
            desc="Choose a theme, set constraints, and let AI propose holdings — then compare against top mutual funds in Pakistan."
            img="https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?q=80&w=1200&auto=format&fit=crop"
            href="/dashboard/fund"
          />
          <Spotlight
            right
            title="Track P/L in real‑time"
            desc="Import CSV, see live P/L and allocation, and keep a simple trade ledger for clarity."
            img="https://images.unsplash.com/photo-1543286386-2e659306cd6c?q=80&w=1200&auto=format&fit=crop"
            href="/dashboard/portfolio"
          />
          <Spotlight
            title="Daily market brief"
            desc="Concise KSE‑100 summary, sector winners/losers, and actionable takeaways delivered daily."
            img="https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?q=80&w=1200&auto=format&fit=crop"
            href="/dashboard/insights"
          />
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-6xl">
          <h3 className="text-xl font-semibold">What users say</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              '“I replaced my paid advisor with MunafaAI. The explanations are gold.”',
              '“DIY fund + daily brief keeps me on track without noise.”',
              '“The exact share calculator saves me so much time.”',
            ].map((q, i) => (
              <div key={i} className="rounded-lg border bg-card p-4 text-sm text-muted-foreground shadow-sm">{q}</div>
            ))}
          </div>
        </div>
      </section>

      {/* Auth CTA */}
      <section className="px-6 py-14">
        <div className="mx-auto max-w-5xl rounded-lg border bg-card p-6 sm:p-8 text-center shadow-sm">
          <h3 className="text-lg font-semibold">Ready to build your PSX edge?</h3>
          <p className="mt-1 text-sm text-muted-foreground">Open the dashboard and start with the Advisor or the DIY Fund creator.</p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <Link href="/dashboard/advisor" className={cn(buttonVariants({ variant: "default" }), "gap-2")}>Start with Advisor</Link>
            <Link href="/dashboard/fund" className={cn(buttonVariants({ variant: "secondary" }))}>Create a Fund</Link>
          </div>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link href="/register" className={cn(buttonVariants({ variant: "secondary" }))}>Create account</Link>
            <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }))}>Sign in</Link>
          </div>
          <div className="mt-4 text-xs text-muted-foreground">designed by Hasnain Ayaz & Team</div>
        </div>
      </section>
    </main>
  );
}

function FeatureCard({ icon: Icon, title, desc, href }: { icon: React.ComponentType<{ className?: string }>; title: string; desc: string; href: string }) {
  return (
    <div className="rounded-lg border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" />
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
      <div className="mt-3">
        <Link href={href} className="text-sm text-primary underline underline-offset-4">Open →</Link>
      </div>
    </div>
  );
}

function Spotlight({ title, desc, img, href, right = false }: { title: string; desc: string; img: string; href: string; right?: boolean }) {
  return (
    <div className={cn("grid items-center gap-6 md:grid-cols-2", right ? "md:[&>div:first-child]:order-2" : "") }>
      <div>
        <h4 className="text-lg font-semibold">{title}</h4>
        <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
        <div className="mt-3">
          <Link href={href} className="text-sm text-primary underline underline-offset-4">Learn more →</Link>
        </div>
      </div>
      <div className="relative h-56 w-full overflow-hidden rounded-xl border bg-card">
        <Image src={img} alt={title} fill sizes="600px" className="object-cover" />
      </div>
    </div>
  );
}
