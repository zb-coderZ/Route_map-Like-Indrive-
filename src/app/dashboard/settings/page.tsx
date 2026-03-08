"use client";

import React from "react";
import { Settings } from "lucide-react";

export default function SettingsPage() {
    return (
        <div className="h-full text-white">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-[#9ca3af] rounded-lg">
                            <Settings className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-white">Settings</h1>
                    </div>
                    <p className="text-[#9ca3af]">
                        Manage your application settings
                    </p>
                </div>

                {/* Empty State */}
                <div className="bg-[#1e2738] rounded-2xl p-8 text-center border border-[#2d3748]">
                    <p className="text-[#9ca3af]">No settings available at this time.</p>
                </div>
            </div>
        </div>
    );
}
