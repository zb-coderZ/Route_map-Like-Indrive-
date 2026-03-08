"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  ClipboardList,
  Bell,
  Calendar,
  FileText,
  Map,
  Settings,
  Wallet
} from "lucide-react";

export default function DashboardPage() {
  const pathname = usePathname();

  const links = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/dashboard/earnings", label: "Earnings", icon: ClipboardList },
    { href: "/dashboard/drivers", label: "Drivers", icon: Bell },
    { href: "/dashboard/customers", label: "Customers", icon: Calendar },
    { href: "/dashboard/route-map", label: "Route Map", icon: FileText },
    { href: "/dashboard/routes", label: "Routes", icon: Map },
    { href: "/dashboard/wallet", label: "Wallet", icon: Wallet },
    { href: "/dashboard/settings", label: "Fare", icon: Settings },
  ];

  return (
    <div className="flex w-92 h-screen bg-[#1A1A1A] border-r border-[#2D2D2D] text-white overflow-hidden rounded-md">
      {/* Sidebar */}
      <aside className="w-72 shrink-0 overflow-y-auto px-3">
        {/* Logo */}
        <div className="p-6 pb-3">
          <div className="w-10 h-10  bg-white rounded-lg flex items-center justify-center">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
              <rect x="4" y="4" width="6" height="6" fill="#000" />
              <rect x="14" y="4" width="6" height="6" fill="#000" />
              <rect x="4" y="14" width="6" height="6" fill="#000" />
              <rect x="14" y="14" width="6" height="6" fill="#000" />
            </svg>
          </div>
        </div>

        {/* Main Section */}
        <div className=" pb-3">
          <p className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider px-3 mb-2">
            Main
          </p>

          <div className="space-y-2">
            {links.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "bg-[#9ca3af] text-white"
                      : "text-[#9ca3af] hover:bg-[#9ca3af] hover:text-white"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}
