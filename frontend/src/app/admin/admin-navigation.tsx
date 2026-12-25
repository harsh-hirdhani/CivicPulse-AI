
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { name: "Dashboard", href: "/admin/dashboard" },
  { name: "Complaints", href: "/admin/complaints" },
  { name: "Departments", href: "/admin/departments" },
  { name: "Analytics", href: "/admin/analytics" },
  { name: "Activity History", href: "/admin/activity" },
];

export default function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav className="mb-8 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
      <div className="flex flex-wrap gap-2">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== "/admin/dashboard" &&
              pathname.startsWith(`${link.href}/`));

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {link.name}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
