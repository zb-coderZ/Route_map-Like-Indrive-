"use client";

import { ClipboardList, Folder } from "lucide-react";
import { useGetDriversQuery } from "@/services/apiSlice";
import { useGetUsersQuery } from "@/services/apiSlice";
import { useGetRoutesQuery } from "@/services/apiSlice";

export default function DashboardPage() {
  const { data: driversData } = useGetDriversQuery(undefined);
  const { data: usersData } = useGetUsersQuery(undefined);
  const { data: routesData } = useGetRoutesQuery(undefined);

  const activeDrivers = driversData?.users?.filter(
    (driver) => driver.driver_status === "enabled"
  );

  const cards = [
    {
      id: 1,
      title: "Total Drivers",
      subtitle: "Total Projects",
      value: driversData?.count,
      change: "+7 vs last month",
      icon: <Folder className="w-22 h-22 text-[#9ca3af]" />,
    },
    {
      id: 2,
      title: "Active Drivers",
      subtitle: "Total Task",
      value: activeDrivers?.length,
      change: "+4 vs last month",
      icon: <ClipboardList className="w-18 h-18 text-[#9ca3af]" />,
    },
    {
      id: 3,
      title: "Customers",
      subtitle: "In Reviews",
      value: usersData?.count,
      change: "+57 vs last month",
      icon: (
        <div className="w-5 h-5 rounded-full border-2 border-[#9ca3af] flex items-center justify-center">
          <span className="text-[10px] text-[#9ca3af] font-semibold">i</span>
        </div>
      ),
    },
    {
      id: 4,
      title: "Route Map",
      subtitle: "In Reviews",
      value: routesData?.count,
      change: "+57 vs last month",
      icon: (
        <div className="w-5 h-5 rounded-full border-2 border-[#9ca3af] flex items-center justify-center">
          <span className="text-[10px] text-[#9ca3af] font-semibold">i</span>
        </div>
      ),
    },
  ];

  return (
    <div className="flex h-screen bg-[#1A1A1A] text-white overflow-hidden rounded-md">
      {/* Main Content */}
      <div className="flex-1 overflow-y-auto ">
        <div className="p-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-5 mb-5">
            {cards.map((card) => (
              <div
                key={card.id}
                className="card rounded-xl p-5 border border-[#2d3748]"
              >
                <p className="text-[#9ca3af] text-md pl-4 pb-2">{card.title}</p>
                <div className="bg-[#1A1A1A] rounded-xl p-2">
                  <div className="flex justify-between p-3">
                    <div className="">
                      <div className="flex items-start justify-between mb-3 "></div>
                      <p className="text-[32px] font-bold text-white mb-1 leading-tight">
                        {card.value}
                      </p>
                      <p className="text-sm text-white font-medium">
                        {card.change}
                      </p>
                    </div>
                    <div className="w-22 h-22 rounded-lg flex items-center justify-center">
                      {card.icon}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
