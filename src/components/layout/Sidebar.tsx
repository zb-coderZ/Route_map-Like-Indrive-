'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

interface SidebarProps {
    children: React.ReactNode;
}

export const Sidebar: React.FC<SidebarProps> = ({ children }) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <aside
            className={`bg-gray-900 text-white transition-all duration-300 ${isOpen ? 'w-64' : 'w-20'
                } min-h-screen`}
        >
            <div className="p-4">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full flex items-center justify-between mb-6"
                >
                    <h2 className={`font-bold text-xl ${isOpen ? 'block' : 'hidden'}`}>
                        Route Map
                    </h2>
                    <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d={isOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
                        />
                    </svg>
                </button>
                <nav>{children}</nav>
            </div>
        </aside>
    );
};

interface NavItemProps {
    icon: React.ReactNode;
    label: string;
    href: string;
    active?: boolean;
}

export const NavItem: React.FC<NavItemProps> = ({ icon, label, href, active = false }) => {
    const router = useRouter();

    return (
        <button
            onClick={() => router.push(href)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${active
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
        >
            {icon}
            <span>{label}</span>
        </button>
    );
};
