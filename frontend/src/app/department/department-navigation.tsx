"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationLinks = [
  {
    name: "Dashboard",
    href: "/department/dashboard",
  },
  {
    name: "Manage Complaints",
    href: "/department/complaints",
  },
];

export default function DepartmentNavigation() {
  const pathname = usePathname();

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap gap-2 px-6 py-3">
        {navigationLinks.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href === "/department/complaints" &&
              pathname.startsWith("/department/complaints/"));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-blue-700 text-white"
                  : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}