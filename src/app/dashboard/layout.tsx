"use client";
import Sidebar from "@/components/Sidebar/Sidebar";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const formattedPath = pathname
    .split("/")
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" / ");
  return (
    <div className="flex h-screen bg-[#1A1A1A] text-white overflow-hidden rounded-md">
      <Sidebar />

      <div className="flex flex-col w-full overflow-auto">
        <div className=" pl-8 flex items-center pt-6 border-b border-[#2D2D2D] pb-4">
          <Home size={16} />
          <p className=" pl-4 text-[#9ca3af] text-sm">{formattedPath}</p>
        </div>
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
