"use client";

import React from "react";
import { Trophy, TrendingUp, DollarSign, Award, Medal } from "lucide-react";

export default function EarningsPage() {
    // Static data - will be replaced with backend data later
    const topDriversByRides = [
        { id: 1, name: "John Smith", rides: 342, avatar: "JS", earnings: 8420.50, rating: 4.9 },
        { id: 2, name: "Sarah Johnson", rides: 298, avatar: "SJ", earnings: 7340.00, rating: 4.8 },
        { id: 3, name: "Michael Chen", rides: 276, avatar: "MC", earnings: 6890.25, rating: 4.9 },
        { id: 4, name: "Emily Davis", rides: 251, avatar: "ED", earnings: 6215.75, rating: 4.7 },
        { id: 5, name: "David Wilson", rides: 234, avatar: "DW", earnings: 5830.00, rating: 4.8 },
        { id: 6, name: "Lisa Anderson", rides: 219, avatar: "LA", earnings: 5450.50, rating: 4.6 },
        { id: 7, name: "James Martinez", rides: 203, avatar: "JM", earnings: 5075.25, rating: 4.7 },
        { id: 8, name: "Jennifer Taylor", rides: 187, avatar: "JT", earnings: 4668.00, rating: 4.8 },
    ];

    const topDriversByEarnings = [
        { id: 1, name: "John Smith", rides: 342, avatar: "JS", earnings: 8420.50, rating: 4.9 },
        { id: 2, name: "Sarah Johnson", rides: 298, avatar: "SJ", earnings: 7340.00, rating: 4.8 },
        { id: 3, name: "Michael Chen", rides: 276, avatar: "MC", earnings: 6890.25, rating: 4.9 },
        { id: 4, name: "Emily Davis", rides: 251, avatar: "ED", earnings: 6215.75, rating: 4.7 },
        { id: 5, name: "David Wilson", rides: 234, avatar: "DW", earnings: 5830.00, rating: 4.8 },
        { id: 6, name: "Lisa Anderson", rides: 219, avatar: "LA", earnings: 5450.50, rating: 4.6 },
        { id: 7, name: "James Martinez", rides: 203, avatar: "JM", earnings: 5075.25, rating: 4.7 },
        { id: 8, name: "Jennifer Taylor", rides: 187, avatar: "JT", earnings: 4668.00, rating: 4.8 },
    ];

    const earningsSummary = [
        {
            id: 1,
            title: "Total Earnings",
            value: "$52,890",
            change: "+12.5%",
            icon: <DollarSign className="w-6 h-6 text-green-400" />,
            bgColor: "bg-green-900/20",
            iconBg: "bg-green-900/30",
        },
        {
            id: 2,
            title: "This Month",
            value: "$8,420",
            change: "+8.2%",
            icon: <TrendingUp className="w-6 h-6 text-blue-400" />,
            bgColor: "bg-blue-900/20",
            iconBg: "bg-blue-900/30",
        },
        {
            id: 3,
            title: "Total Rides",
            value: "2,108",
            change: "+15.3%",
            icon: <Trophy className="w-6 h-6 text-yellow-400" />,
            bgColor: "bg-yellow-900/20",
            iconBg: "bg-yellow-900/30",
        },
        {
            id: 4,
            title: "Avg per Ride",
            value: "$25.08",
            change: "+3.1%",
            icon: <Award className="w-6 h-6 text-purple-400" />,
            bgColor: "bg-purple-900/20",
            iconBg: "bg-purple-900/30",
        },
    ];

    const getMedalIcon = (position: number) => {
        switch (position) {
            case 1:
                return <Trophy className="w-5 h-5 text-yellow-400" />;
            case 2:
                return <Medal className="w-5 h-5 text-gray-300" />;
            case 3:
                return <Medal className="w-5 h-5 text-orange-400" />;
            default:
                return null;
        }
    };

    const getPositionColor = (position: number) => {
        switch (position) {
            case 1:
                return "text-yellow-400 bg-yellow-900/20";
            case 2:
                return "text-gray-300 bg-gray-700/20";
            case 3:
                return "text-orange-400 bg-orange-900/20";
            default:
                return "text-[#9ca3af] bg-[#2D2D2D]";
        }
    };

    return (
        <div className="h-full text-white">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-white mb-2">Earnings Dashboard</h1>
                    <p className="text-[#9ca3af]">
                        Track driver performance and earnings leaderboard
                    </p>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {earningsSummary.map((card) => (
                        <div
                            key={card.id}
                            className={`${card.bgColor} border border-[#2D2D2D] rounded-lg p-5`}
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div className={`p-2 ${card.iconBg} rounded-lg`}>
                                    {card.icon}
                                </div>
                                <span className="text-xs text-green-400 font-semibold">
                                    {card.change}
                                </span>
                            </div>
                            <h3 className="text-[#9ca3af] text-sm mb-1">{card.title}</h3>
                            <p className="text-2xl font-bold text-white">{card.value}</p>
                        </div>
                    ))}
                </div>

                {/* Leaderboards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Top Drivers by Number of Rides */}
                    <div className="bg-[#1A1A1A] border border-[#2D2D2D] rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-[#2D2D2D] rounded-lg">
                                <Trophy className="w-6 h-6 text-[#9ca3af]" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">
                                    Top Drivers by Rides
                                </h2>
                                <p className="text-sm text-[#9ca3af]">Most active drivers this month</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {topDriversByRides.map((driver, index) => (
                                <div
                                    key={driver.id}
                                    className="flex items-center gap-4 p-4 border border-[#2D2D2D] rounded-lg hover:border-[#3D3D3D] transition-colors"
                                >
                                    {/* Position */}
                                    <div
                                        className={`w-10 h-10 flex items-center justify-center rounded-lg font-bold ${getPositionColor(
                                            index + 1
                                        )}`}
                                    >
                                        {index + 1 <= 3 ? (
                                            getMedalIcon(index + 1)
                                        ) : (
                                            <span>{index + 1}</span>
                                        )}
                                    </div>

                                    {/* Avatar */}
                                    <div className="w-12 h-12 bg-[#9ca3af] rounded-full flex items-center justify-center font-bold text-[#1A1A1A]">
                                        {driver.avatar}
                                    </div>

                                    {/* Driver Info */}
                                    <div className="flex-1">
                                        <h3 className="text-white font-semibold">{driver.name}</h3>
                                        <div className="flex items-center gap-3 text-sm text-[#9ca3af]">
                                            <span>{driver.rides} rides</span>
                                            <span>•</span>
                                            <span>⭐ {driver.rating}</span>
                                        </div>
                                    </div>

                                    {/* Earnings */}
                                    <div className="text-right">
                                        <p className="text-white font-bold">
                                            ${driver.earnings.toFixed(2)}
                                        </p>
                                        <p className="text-xs text-[#9ca3af]">Total earned</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Top Drivers by Earnings */}
                    <div className="bg-[#1A1A1A] border border-[#2D2D2D] rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-[#2D2D2D] rounded-lg">
                                <DollarSign className="w-6 h-6 text-[#9ca3af]" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">
                                    Top Earners
                                </h2>
                                <p className="text-sm text-[#9ca3af]">Highest earnings this month</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {topDriversByEarnings.map((driver, index) => (
                                <div
                                    key={driver.id}
                                    className="flex items-center gap-4 p-4 border border-[#2D2D2D] rounded-lg hover:border-[#3D3D3D] transition-colors"
                                >
                                    {/* Position */}
                                    <div
                                        className={`w-10 h-10 flex items-center justify-center rounded-lg font-bold ${getPositionColor(
                                            index + 1
                                        )}`}
                                    >
                                        {index + 1 <= 3 ? (
                                            getMedalIcon(index + 1)
                                        ) : (
                                            <span>{index + 1}</span>
                                        )}
                                    </div>

                                    {/* Avatar */}
                                    <div className="w-12 h-12 bg-[#9ca3af] rounded-full flex items-center justify-center font-bold text-[#1A1A1A]">
                                        {driver.avatar}
                                    </div>

                                    {/* Driver Info */}
                                    <div className="flex-1">
                                        <h3 className="text-white font-semibold">{driver.name}</h3>
                                        <div className="flex items-center gap-3 text-sm text-[#9ca3af]">
                                            <span>{driver.rides} rides</span>
                                            <span>•</span>
                                            <span>⭐ {driver.rating}</span>
                                        </div>
                                    </div>

                                    {/* Earnings */}
                                    <div className="text-right">
                                        <p className="text-green-400 font-bold text-lg">
                                            ${driver.earnings.toFixed(2)}
                                        </p>
                                        <p className="text-xs text-[#9ca3af]">Total earned</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Info Footer */}
                <div className="mt-6 bg-[#1A1A1A] border border-[#2D2D2D] rounded-lg p-4">
                    <p className="text-[#9ca3af] text-sm">
                        <span className="font-semibold text-white">Note:</span> This is currently showing static data.
                        Leaderboards will be updated with real-time data once the backend is integrated.
                    </p>
                </div>
            </div>
        </div>
    );
}
