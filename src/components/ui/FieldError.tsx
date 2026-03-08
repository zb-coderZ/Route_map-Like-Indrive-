import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface FieldErrorProps {
    message?: string;
    show?: boolean;
}

export default function FieldError({ message, show = false }: FieldErrorProps) {
    if (!show || !message) return null;

    return (
        <div className="flex items-center gap-2 mt-1 text-sm text-red-400 animate-fadeIn">
            <AlertTriangle className="w-3 h-3 shrink-0" />
            <span>{message}</span>
        </div>
    );
}

// Add CSS animation for smooth appearance
export const fieldErrorStyles = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  .animate-fadeIn {
    animation: fadeIn 0.2s ease-out;
  }
`;