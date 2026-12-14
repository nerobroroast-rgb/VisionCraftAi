"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, Sparkles, X } from "lucide-react";

const navItems = [
  ["How it works", "/#how-it-works"],
  ["Explore boards", "/#gallery"],
  ["About", "/about"],
  ["My boards", "/saved"],
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/" onClick={() => setOpen(false)} aria-label="VisionCraft AI home">
          <span className="brand-mark"><Sparkles size={16} strokeWidth={1.8} /></span>
          <span>visioncraft<span className="brand-ai">.ai</span></span>
        </Link>
        <nav className={`main-nav ${open ? "nav-open" : ""}`} aria-label="Main navigation">
          {navItems.map(([label, href]) => (
            <Link key={label} href={href} onClick={() => setOpen(false)} className={pathname === href ? "nav-active" : ""}>{label}</Link>
          ))}
          <Link className="nav-mobile-cta" href="/create" onClick={() => setOpen(false)}>Create my board <ArrowUpRight size={15} /></Link>
        </nav>
        <div className="header-actions">
          <Link className="header-cta" href="/create">Start creating <ArrowUpRight size={15} /></Link>
          <button className="menu-toggle" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
