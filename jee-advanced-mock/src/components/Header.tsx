"use client";

import Link from "next/link";
import { BookOpen, Home, BarChart3, FileText } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-slate-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition">
            <BookOpen className="w-7 h-7 text-amber-400" />
            <span className="text-xl font-bold tracking-tight">JEE Advanced Prep</span>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            <NavLink href="/" icon={<Home className="w-4 h-4" />} label="Home" />
            <NavLink href="/results" icon={<BarChart3 className="w-4 h-4" />} label="Results" />
          </nav>
        </div>
      </div>
    </header>
  );
}

function NavLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition"
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
