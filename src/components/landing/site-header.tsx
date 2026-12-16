"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand";

import { nav as links } from "./navigation";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = links.map(({ href }) => document.getElementById(href.slice(2)));
    function update() {
      const current = sections.find((section) => {
        if (!section) return false;
        const rect = section.getBoundingClientRect();
        return rect.top <= 150 && rect.bottom > 150;
      });
      setActive(current?.id ?? "");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <header ref={header} className="sticky top-2 z-40 mx-auto w-[calc(100%-1rem)] max-w-[1200px] sm:top-4 sm:w-[calc(100%-3rem)]">
      <div className="relative flex h-16 items-center justify-between gap-2 rounded-2xl border border-white/70 bg-white/95 pr-2 pl-3 shadow-[0_8px_35px_#09182b24] backdrop-blur-xl sm:h-20 sm:rounded-[22px] sm:pr-4 sm:pl-6">
        <Link href="/" aria-label="Hot Water Experts home" onClick={() => setOpen(false)}>
          <Logo className="w-[clamp(112px,36vw,170px)] lg:w-44 xl:w-48" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map(({ href, label }) => (
            <a key={href} href={href} aria-current={active === href.slice(2) ? "location" : undefined}
              className="rounded-xl px-3 py-3 text-sm font-medium text-graphite transition-colors hover:bg-mist aria-current:bg-tint aria-current:text-blue-deep xl:px-4">
              {label}
            </a>
          ))}
        </nav>
        <Link href="/estimate" className="group ml-auto flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#215fd5] px-3 text-[13px] font-semibold text-white transition-colors hover:bg-[#174aae] sm:h-12 sm:gap-4 sm:px-5 sm:text-sm lg:ml-0">
          <span className="sm:hidden">Estimate</span><span className="hidden sm:inline">Get my estimate</span>
          <ArrowUpRight size={18} className="motion-safe:transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
        <button type="button" ref={toggle} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
          aria-controls="mobile-nav" onClick={() => setOpen(!open)} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl bg-mist lg:hidden">
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav hidden={!open} id="mobile-nav" aria-label="Mobile" className="absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-120px)] overflow-auto rounded-2xl bg-white p-3 shadow-2xl lg:hidden">
          {links.map(({ href, label }) => (
            <a key={href} href={href} onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-xl px-4 py-4 font-medium hover:bg-tint">
              {label}<ArrowRight size={17} className="text-blue-deep" />
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
