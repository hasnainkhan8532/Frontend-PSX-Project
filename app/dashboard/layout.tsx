import Link from "next/link";
import { ReactNode } from "react";
import Image from "next/image";
import { imgLogo1 } from "@/lib/figma-assets";
import { Home, Settings, Bot, LineChart, PieChart, MessageCircle, ActivitySquare, Calculator } from "lucide-react";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "@/components/breadcrumbs";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full md:grid md:grid-cols-[240px_1fr]">
      <aside className="hidden md:block border-r bg-sidebar text-sidebar-foreground">
        <div className="h-16 flex items-center justify-between px-4 border-b">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="relative inline-block h-10 w-[160px] md:h-12 md:w-[200px]">
              <Image src={imgLogo1} alt="PSX Logo" fill sizes="(max-width: 768px) 160px, 200px" className="object-contain" />
            </span>
            <span className="sr-only">PSX Dashboard</span>
          </Link>
          
        </div>
        <nav className="px-2 py-4 grid gap-1 text-sm">
          <NavItem href="/dashboard" icon={Home} label="Overview" className="hover:bg-accent hover:text-accent-foreground" />
          <NavItem href="/dashboard/advisor" icon={Bot} label="Advisor" className="hover:bg-primary/10" />
          <NavItem href="/dashboard/fund" icon={LineChart} label="DIY Fund" className="hover:bg-accent/30" />
          <NavItem href="/dashboard/portfolio" icon={PieChart} label="Portfolio" className="hover:bg-primary/10" />
          <NavItem href="/dashboard/chat" icon={MessageCircle} label="Chatbot" className="hover:bg-accent/30" />
          <NavItem href="/dashboard/insights" icon={ActivitySquare} label="Insights" className="hover:bg-primary/10" />
          <NavItem href="/dashboard/calculator" icon={Calculator} label="Calculator" className="hover:bg-accent/30" />
          <NavItem href="/dashboard/settings" icon={Settings} label="Settings" className="hover:bg-accent hover:text-accent-foreground" />
        </nav>
      </aside>
      <main className="flex flex-col min-h-screen">
        <div className="h-14 flex items-center justify-between border-b px-4 md:hidden bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="relative inline-block h-8 w-[140px]">
              <Image src={imgLogo1} alt="PSX Logo" fill sizes="140px" className="object-contain" />
            </span>
            <span className="sr-only">PSX Dashboard</span>
          </Link>
          
        </div>
        <div className="p-4 md:p-6 lg:p-8 flex-1">
          <Breadcrumbs />
          {children}
        </div>
      </main>
    </div>
  );
}

function NavItem({
  href,
  icon: Icon,
  label,
  className,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-md px-4 py-3 text-base",
        className
      )}
    >
      <Icon className="h-5 w-5" />
      <span>{label}</span>
    </Link>
  );
}


