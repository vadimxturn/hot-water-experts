"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  Calendar,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  FileBadge,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  ScrollText,
  Search,
  Settings,
  Shield,
  Users,
  Wrench,
  BarChart3,
  Kanban,
  Briefcase,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { newJobAction, logoutAction } from "@/server/actions";
import type { AlertItem } from "@/lib/queries";

interface SearchRow {
  title: string;
  meta: string;
  href: string;
  group: string;
}

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/leads", label: "Leads", icon: Inbox, count: "leads" },
  { href: "/admin/pipeline", label: "Pipeline", icon: Kanban, count: "pipeline" },
  { href: "/admin/jobs", label: "Jobs", icon: Briefcase },
  { href: "/admin/calendar", label: "Calendar", icon: Calendar },
  { href: "/admin/permits", label: "Permits", icon: FileBadge, count: "permits" },
  { href: "/admin/inspections", label: "Inspections", icon: ClipboardCheck },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/techs", label: "Techs", icon: Wrench },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
] as const;

export function AdminShell({
  session,
  counts,
  alerts,
  search,
  ghlLabel,
  children,
}: {
  session: { name: string; title: string; initials: string; role: string };
  counts: { leads: number; pipeline: number; permits: number; permitsOld: number; today: number };
  alerts: AlertItem[];
  search: SearchRow[];
  ghlLabel: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState("");
  const [bell, setBell] = useState(false);
  const countMap: Record<string, number> = counts;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPalette(true);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b") {
        event.preventDefault();
        setCollapsed((value) => !value);
      }
      if (event.key === "Escape") {
        setPalette(false);
        setNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = q
      ? search.filter((row) => `${row.title} ${row.meta} ${row.group}`.toLowerCase().includes(q))
      : search.slice(0, 8);
    return rows.slice(0, 12);
  }, [query, search]);

  const crumb = crumbFor(pathname);

  return (
    <div className="office-scope min-h-dvh bg-canvas text-ink">
      {navOpen && <button type="button" aria-label="Close menu" className="fixed inset-0 z-20 bg-night/40 backdrop-blur-[2px] lg:hidden" onClick={() => setNavOpen(false)} />}
      <aside className={`${navOpen ? "flex" : "hidden"} fixed inset-y-0 left-0 z-30 w-[232px] flex-col bg-night text-white transition-[width] duration-200 lg:flex ${collapsed ? "lg:w-16" : "lg:w-[232px]"}`}>
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/admin" className={collapsed ? "lg:sr-only" : ""}>
            <Logo reversed className="h-[22px] w-auto" />
          </Link>
          <button type="button" aria-label="Collapse sidebar" className="hidden h-8 w-8 place-items-center rounded-lg text-white/40 hover:bg-white/5 hover:text-white lg:grid" onClick={() => setCollapsed((value) => !value)}>
            {collapsed ? "»" : "«"}
          </button>
        </div>
        <button type="button" onClick={() => setPalette(true)} className="mx-3 mb-4 flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-[13px] text-white/50 transition-colors hover:bg-white/[0.08] hover:text-white/80">
          <Search className="h-4 w-4" />
          {!collapsed && <span className="flex-1 text-left">Search or jump to...</span>}
          {!collapsed && <span className="rounded border border-white/15 px-1 text-[10px] text-white/40">⌘K</span>}
        </button>
        <nav className="flex-1 overflow-y-auto px-3">
          {!collapsed && <p className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/30">Operations</p>}
          {links.map((item) => {
            const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
            const Icon = item.icon;
            const count = "count" in item ? countMap[item.count] : undefined;
            return (
              <Link key={item.href} href={item.href} className={`relative mb-0.5 flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] font-medium transition-colors ${active ? "bg-white/10 text-white before:absolute before:-left-3 before:top-2 before:h-5 before:w-[3px] before:rounded-r-full before:bg-brand" : "text-white/55 hover:bg-white/[0.05] hover:text-white"}`}>
                <Icon className={`h-[17px] w-[17px] shrink-0 ${active ? "text-brand" : ""}`} />
                {!collapsed && <span className="flex-1">{item.label}</span>}
                {!collapsed && typeof count === "number" && <span className={`min-w-5 rounded-full px-1.5 text-center text-[11px] font-semibold tabular-nums ${active ? "bg-brand text-white" : "bg-white/10 text-white/60"}`}>{count}</span>}
              </Link>
            );
          })}
          {!collapsed && <p className="mt-6 px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/30">Office</p>}
          <div className="mt-1">
            {(
              [
                { href: "/admin/day-plan", label: "Day plan", icon: CalendarDays },
                { href: "/admin/customers", label: "Customers", icon: Users },
                { href: "/admin/staff", label: "Staff and roles", icon: Shield },
                { href: "/admin/activity", label: "Activity log", icon: ScrollText },
                { href: "/admin/sms", label: "SMS templates", icon: MessageSquare },
                { href: "/admin/settings", label: "Settings", icon: Settings },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className={`mb-0.5 flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] font-medium transition-colors ${pathname === item.href ? "bg-white/10 text-white" : "text-white/55 hover:bg-white/[0.05] hover:text-white"}`}>
                  <Icon className="h-[17px] w-[17px] shrink-0" />
                  {!collapsed && item.label}
                </Link>
              );
            })}
          </div>
        </nav>
        <form action={logoutAction} className="mt-2 border-t border-white/10 px-3 py-3">
          <button type="submit" className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-[13px] hover:bg-white/[0.05]" title="Sign out">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue text-[11px] font-semibold text-white">{session.initials}</span>
            {!collapsed && (
              <span>
                <span className="block font-medium text-white">{session.name}</span>
                <span className="block text-[11px] text-white/45">{session.title} · Sign out</span>
              </span>
            )}
          </button>
        </form>
      </aside>

      <div className={collapsed ? "lg:pl-16" : "lg:pl-[232px]"}>
        <div className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-white/90 px-3 backdrop-blur-md lg:hidden">
          <button type="button" aria-label="Open menu" className="grid h-8 w-8 place-items-center rounded-md text-ink" onClick={() => setNavOpen(true)}>
            <span className="sr-only">Open menu</span>
            <span aria-hidden="true" className="flex flex-col gap-1">
              <span className="block h-px w-4 bg-ink" />
              <span className="block h-px w-4 bg-ink" />
              <span className="block h-px w-4 bg-ink" />
            </span>
          </button>
          <p className="min-w-0 flex-1 truncate text-sm text-slate">{crumb[1]}</p>
          <button type="button" className="relative grid h-8 w-8 place-items-center rounded-md" aria-label="Alerts" onClick={() => setBell((value) => !value)}>
            <Bell className="h-4 w-4" />
            {alerts.length > 0 && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-danger" />}
          </button>
          {pathname !== "/admin" && !pathname.startsWith("/admin/settings") && (
            <form action={newJobAction}>
              <button className="office-btn office-btn-primary" type="submit">+ New job</button>
            </form>
          )}
        </div>
        <header className={`sticky top-0 z-20 hidden h-14 items-center gap-3 border-b border-line bg-white/85 px-6 backdrop-blur-md ${pathname === "/admin" ? "" : "lg:flex"}`}>
          <p className="text-sm text-slate">
            {crumb[0]} <span className="px-1">/</span> <span className="font-medium text-ink">{crumb[1]}</span>
          </p>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden items-center gap-1 text-xs text-slate sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {ghlLabel}
            </span>
            <button type="button" className="relative grid h-8 w-8 place-items-center rounded-md hover:bg-white" aria-label="Alerts" onClick={() => setBell((value) => !value)}>
              <Bell className="h-4 w-4" />
              {alerts.length > 0 && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-danger" />}
            </button>
            {pathname.startsWith("/admin/settings") ? null : (
              <form action={newJobAction}>
                <button className="office-btn office-btn-primary" type="submit">+ New job</button>
              </form>
            )}
          </div>
        </header>
        {bell && (
          <div className="fixed right-3 top-14 z-40 w-[min(20rem,calc(100%-24px))] rounded-xl border border-line bg-white p-2 shadow-[var(--shadow-lift)] lg:right-6">
            {alerts.map((alert) => (
              <Link key={alert.id} href={alert.href} onClick={() => setBell(false)} className="block rounded-md px-2 py-2 hover:bg-mist">
                <span className="block text-[13px] font-medium">{alert.title}</span>
                <span className="block text-xs text-slate">{alert.detail}</span>
              </Link>
            ))}
          </div>
        )}
        <div className={pathname === "/admin" ? "" : "mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8"}>{children}</div>
      </div>

      {palette && (
        <div className="fixed inset-0 z-50 bg-night/30 backdrop-blur-[2px]" onClick={() => setPalette(false)}>
          <div className="mx-auto mt-[12vh] w-[min(640px,calc(100%-32px))] overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow-float)]" onClick={(event) => event.stopPropagation()}>
            <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search or jump to..." className="h-14 w-full border-b border-line px-5 text-[15px] outline-none" />
            <ul className="max-h-80 overflow-auto p-2">
              {results.map((row) => (
                <li key={row.href + row.title}>
                  <Link href={row.href} onClick={() => setPalette(false)} className="flex items-center justify-between rounded-md px-2 py-2 text-sm hover:bg-tint">
                    <span>{row.title}</span>
                    <span className="text-xs text-slate">{row.meta}</span>
                  </Link>
                </li>
              ))}
              {results.length === 0 && <li className="px-2 py-6 text-center text-sm text-slate">No matches</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function crumbFor(pathname: string): [string, string] {
  if (pathname.startsWith("/admin/jobs/")) return ["Jobs", pathname.split("/").pop() || "Job"];
  if (pathname.startsWith("/admin/permits/job/")) return ["Permits", "Job tracker"];
  if (pathname.includes("/packet")) return ["Permits", "Packet"];
  if (pathname.startsWith("/admin/customers/")) return ["Customers", "Profile"];
  if (pathname.startsWith("/admin/techs/")) return ["Technicians", "Profile"];
  const map: Record<string, [string, string]> = {
    "/admin": ["Operations", "Dashboard"],
    "/admin/leads": ["Sales", "Leads"],
    "/admin/pipeline": ["Operations", "Pipeline"],
    "/admin/jobs": ["Operations", "Jobs"],
    "/admin/day-plan": ["Dispatch", "Day plan"],
    "/admin/calendar": ["Dispatch", "Calendar"],
    "/admin/customers": ["Customers", "All"],
    "/admin/permits": ["Permits", "By jurisdiction"],
    "/admin/inspections": ["Permits", "Inspections"],
    "/admin/payments": ["Money", "Payments"],
    "/admin/techs": ["Team", "Technicians"],
    "/admin/reports": ["Reports", "Overview"],
    "/admin/staff": ["Team", "Staff and roles"],
    "/admin/activity": ["Office", "Activity log"],
    "/admin/sms": ["Messages", "SMS templates"],
    "/admin/settings": ["Settings", "Booking and price"],
  };
  return map[pathname] || ["Office", "Page"];
}
