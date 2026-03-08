'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

interface HeaderProps {
    title?: string;
}

export const Header: React.FC<HeaderProps> = ({ title = 'Dashboard' }) => {
    const router = useRouter();

    const handleLogout = () => {
        // TODO: Implement logout logic
        router.push('/auth/login');
    };

    return (
        <header className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">{title}</h1>

                <div className="flex items-center gap-4">
                    <button className="relative p-2 text-gray-600 hover:text-gray-900">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                    </button>

                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">John Doe</p>
                            <p className="text-xs text-gray-500">Admin</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium">
                            JD
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="ml-4 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
};
