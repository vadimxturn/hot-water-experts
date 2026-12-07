"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Home, Inbox, User } from "lucide-react";

const links = [
  { href: "/tech", label: "Today", icon: Home },
  { href: "/tech/schedule", label: "Schedule", icon: CalendarDays },
  { href: "/tech/offers", label: "Offers", icon: Inbox },
  { href: "/tech/profile", label: "Profile", icon: User },
] as const;

export function TechNav() {
  const pathname = usePathname();
  return (
    <nav className="sticky bottom-0 z-20 grid grid-cols-4 border-t border-line bg-white/95 pb-[max(10px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md">
      {links.map(({ href, label, icon: Icon }) => {
        const active = href === "/tech" ? pathname === "/tech" || pathname.startsWith("/tech/jobs") : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-col items-center gap-1 py-1 text-[11px] font-medium transition-colors ${active ? "text-blue" : "text-slate hover:text-ink"}`}
          >
            <span className={`grid h-7 w-12 place-items-center rounded-full ${active ? "bg-tint" : ""}`}>
              <Icon className="h-[18px] w-[18px]" aria-hidden />
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
