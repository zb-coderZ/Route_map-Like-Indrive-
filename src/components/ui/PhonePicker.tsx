"use client";

import React, { useState, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { createPortal } from "react-dom";

interface Country {
    code: string;
    name: string;
    dialCode: string;
    flag: string;
    phoneLength: { min: number; max: number };
    pattern: string;
}

interface PhonePickerProps {
    value: string;
    onChange: (value: string) => void;
    className?: string;
    placeholder?: string;
    error?: boolean;
}

// 20 countries Phone number list with flag icon URLs
const countries: Country[] = [
    { code: "LB", name: "Lebanon", dialCode: "+961", flag: "https://flagcdn.com/w40/lb.png", phoneLength: { min: 8, max: 8 }, pattern: "XX XXX XXX" },
    { code: "SY", name: "Syria", dialCode: "+963", flag: "https://flagcdn.com/w40/sy.png", phoneLength: { min: 8, max: 9 }, pattern: "XX XXX XXXX" },
    { code: "TR", name: "Turkey", dialCode: "+90", flag: "https://flagcdn.com/w40/tr.png", phoneLength: { min: 10, max: 10 }, pattern: "XXX XXX XX XX" },
    { code: "JO", name: "Jordan", dialCode: "+962", flag: "https://flagcdn.com/w40/jo.png", phoneLength: { min: 8, max: 9 }, pattern: "X XXXX XXXX" },
    { code: "IQ", name: "Iraq", dialCode: "+964", flag: "https://flagcdn.com/w40/iq.png", phoneLength: { min: 10, max: 10 }, pattern: "XXX XXX XXXX" },
    { code: "SA", name: "Saudi Arabia", dialCode: "+966", flag: "https://flagcdn.com/w40/sa.png", phoneLength: { min: 9, max: 9 }, pattern: "XX XXX XXXX" },
    { code: "AE", name: "UAE", dialCode: "+971", flag: "https://flagcdn.com/w40/ae.png", phoneLength: { min: 9, max: 9 }, pattern: "XX XXX XXXX" },
    { code: "KW", name: "Kuwait", dialCode: "+965", flag: "https://flagcdn.com/w40/kw.png", phoneLength: { min: 8, max: 8 }, pattern: "XXXX XXXX" },
    { code: "QA", name: "Qatar", dialCode: "+974", flag: "https://flagcdn.com/w40/qa.png", phoneLength: { min: 8, max: 8 }, pattern: "XXXX XXXX" },
    { code: "BH", name: "Bahrain", dialCode: "+973", flag: "https://flagcdn.com/w40/bh.png", phoneLength: { min: 8, max: 8 }, pattern: "XXXX XXXX" },
    { code: "OM", name: "Oman", dialCode: "+968", flag: "https://flagcdn.com/w40/om.png", phoneLength: { min: 8, max: 8 }, pattern: "XXXX XXXX" },
    { code: "YE", name: "Yemen", dialCode: "+967", flag: "https://flagcdn.com/w40/ye.png", phoneLength: { min: 7, max: 9 }, pattern: "XXX XXX XXX" },
    { code: "IR", name: "Iran", dialCode: "+98", flag: "https://flagcdn.com/w40/ir.png", phoneLength: { min: 10, max: 10 }, pattern: "XXX XXX XXXX" },
    { code: "AF", name: "Afghanistan", dialCode: "+93", flag: "https://flagcdn.com/w40/af.png", phoneLength: { min: 9, max: 9 }, pattern: "XX XXX XXXX" },
    { code: "PK", name: "Pakistan", dialCode: "+92", flag: "https://flagcdn.com/w40/pk.png", phoneLength: { min: 10, max: 10 }, pattern: "XXX XXX XXXX" },
    { code: "IN", name: "India", dialCode: "+91", flag: "https://flagcdn.com/w40/in.png", phoneLength: { min: 10, max: 10 }, pattern: "XXXXX XXXXX" },
    { code: "BD", name: "Bangladesh", dialCode: "+880", flag: "https://flagcdn.com/w40/bd.png", phoneLength: { min: 10, max: 10 }, pattern: "XXXX XXXXXX" },
    { code: "LK", name: "Sri Lanka", dialCode: "+94", flag: "https://flagcdn.com/w40/lk.png", phoneLength: { min: 9, max: 9 }, pattern: "XX XXX XXXX" },
    { code: "MV", name: "Maldives", dialCode: "+960", flag: "https://flagcdn.com/w40/mv.png", phoneLength: { min: 7, max: 7 }, pattern: "XXX XXXX" },
    { code: "CY", name: "Cyprus", dialCode: "+357", flag: "https://flagcdn.com/w40/cy.png", phoneLength: { min: 8, max: 8 }, pattern: "XX XXX XXX" },
];

export default function PhonePicker({
    value,
    onChange,
    className = "",
    error = false,
}: PhonePickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]); // Default to Lebanon
    const [phoneNumber, setPhoneNumber] = useState("");
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [buttonRect, setButtonRect] = useState<DOMRect | null>(null);

    // Parse existing value to extract country code and number
    React.useEffect(() => {
        if (value) {
            const foundCountry = countries.find(country =>
                value.startsWith(country.dialCode)
            );
            if (foundCountry) {
                setSelectedCountry(foundCountry);
                setPhoneNumber(value.replace(foundCountry.dialCode, "").trim());
            } else {
                setPhoneNumber(value);
            }
        } else {
            setPhoneNumber("");
        }
    }, [value]);

    // Handle ESC key to close dropdown
    React.useEffect(() => {
        const handleEscKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscKey);
        }

        return () => {
            document.removeEventListener('keydown', handleEscKey);
        };
    }, [isOpen]);

    const handleCountrySelect = (country: Country) => {
        setSelectedCountry(country);
        setIsOpen(false);

        // Reformat existing phone number for new country
        if (phoneNumber) {
            const digitsOnly = phoneNumber.replace(/\D/g, '');
            const maxLength = country.phoneLength.max;
            const trimmedDigits = digitsOnly.substring(0, maxLength);
            const formatted = formatPhoneNumber(trimmedDigits, country);
            setPhoneNumber(formatted);
            const fullNumber = `${country.dialCode} ${formatted}`;
            onChange(fullNumber);
        } else {
            const fullNumber = country.dialCode;
            onChange(fullNumber);
        }
    };

    const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let number = e.target.value;

        // Remove all non-digits
        number = number.replace(/\D/g, '');

        // Apply country-specific length limit
        const maxLength = selectedCountry.phoneLength.max;
        if (number.length > maxLength) {
            number = number.substring(0, maxLength);
        }

        // Format the number based on country pattern
        const formatted = formatPhoneNumber(number, selectedCountry);

        setPhoneNumber(formatted);
        const fullNumber = formatted ? `${selectedCountry.dialCode} ${formatted}` : selectedCountry.dialCode;
        onChange(fullNumber);
    };

    // Format phone number according to country pattern
    const formatPhoneNumber = (number: string, country: Country) => {
        if (!number) return "";

        // Simple formatting based on common patterns
        switch (country.code) {
            case "PK": // Pakistan: XXX XXX XXXX
                if (number.length <= 3) return number;
                if (number.length <= 6) return `${number.slice(0, 3)} ${number.slice(3)}`;
                return `${number.slice(0, 3)} ${number.slice(3, 6)} ${number.slice(6)}`;

            case "IN": // India: XXXXX XXXXX  
                if (number.length <= 5) return number;
                return `${number.slice(0, 5)} ${number.slice(5)}`;

            case "TR": // Turkey: XXX XXX XX XX
                if (number.length <= 3) return number;
                if (number.length <= 6) return `${number.slice(0, 3)} ${number.slice(3)}`;
                if (number.length <= 8) return `${number.slice(0, 3)} ${number.slice(3, 6)} ${number.slice(6)}`;
                return `${number.slice(0, 3)} ${number.slice(3, 6)} ${number.slice(6, 8)} ${number.slice(8)}`;

            case "LB": // Lebanon: XX XXX XXX
            case "SY": // Syria: XX XXX XXXX
            case "SA": // Saudi Arabia: XX XXX XXXX  
            case "AE": // UAE: XX XXX XXXX
            case "AF": // Afghanistan: XX XXX XXXX
            case "LK": // Sri Lanka: XX XXX XXXX
                if (number.length <= 2) return number;
                if (number.length <= 5) return `${number.slice(0, 2)} ${number.slice(2)}`;
                return `${number.slice(0, 2)} ${number.slice(2, 5)} ${number.slice(5)}`;

            case "BD": // Bangladesh: XXXX XXXXXX
                if (number.length <= 4) return number;
                return `${number.slice(0, 4)} ${number.slice(4)}`;

            case "KW": // Kuwait, Qatar, Bahrain, Oman: XXXX XXXX
            case "QA":
            case "BH":
            case "OM":
                if (number.length <= 4) return number;
                return `${number.slice(0, 4)} ${number.slice(4)}`;

            case "MV": // Maldives: XXX XXXX
                if (number.length <= 3) return number;
                return `${number.slice(0, 3)} ${number.slice(3)}`;

            case "CY": // Cyprus: XX XXX XXX
                if (number.length <= 2) return number;
                if (number.length <= 5) return `${number.slice(0, 2)} ${number.slice(2)}`;
                return `${number.slice(0, 2)} ${number.slice(2, 5)} ${number.slice(5)}`;

            default:
                // Generic formatting for other countries
                if (number.length <= 3) return number;
                if (number.length <= 6) return `${number.slice(0, 3)} ${number.slice(3)}`;
                return `${number.slice(0, 3)} ${number.slice(3, 6)} ${number.slice(6)}`;
        }
    };

    return (
        <div className="relative">
            <div className={`flex rounded-xl border bg-[#1a1f2e] overflow-hidden ${error
                ? "border-red-500 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/20"
                : "border-[#2d3748] focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20"
                } ${className}`}>

                {/* Country Selector */}
                <div className="relative">
                    <button
                        ref={buttonRef}
                        type="button"
                        onClick={() => {
                            if (buttonRef.current) {
                                setButtonRect(buttonRef.current.getBoundingClientRect());
                            }
                            setIsOpen(!isOpen);
                        }}
                        className="flex items-center gap-2 px-3 py-3 hover:bg-[#2d3748] transition-colors border-r border-[#2d3748] min-w-0"
                    >
                        <img
                            src={selectedCountry.flag}
                            alt={`${selectedCountry.name} flag`}
                            className="w-6 h-4 object-cover rounded-sm border border-gray-600"
                        />
                        <span className="text-white font-medium text-sm whitespace-nowrap">
                            {selectedCountry.dialCode}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>


                </div>

                {/* Phone Number Input */}
                <input
                    type="tel"
                    value={phoneNumber}
                    onChange={handlePhoneNumberChange}
                    className="flex-1 px-4 py-3 bg-transparent text-white placeholder:text-gray-600 outline-none"
                    placeholder={selectedCountry.pattern.replace(/X/g, '0')}
                    maxLength={selectedCountry.phoneLength.max + Math.floor(selectedCountry.phoneLength.max / 3)} // Account for spaces
                />
            </div>

            {/* Portal-based Dropdown */}
            {isOpen && buttonRect && typeof window !== "undefined" && createPortal(
                <div
                    className="bg-[#0f172a] border-2 border-blue-500/50 rounded-xl shadow-2xl max-h-60 overflow-y-auto min-w-[280px] w-max"
                    style={{
                        position: 'fixed',
                        top: buttonRect.bottom + 4,
                        left: buttonRect.left,
                        zIndex: 9999
                    }}
                    onMouseDown={(e) => e.preventDefault()} // Prevent dropdown from closing when interacting
                >
                    {countries.map((country) => (
                        <button
                            key={country.code}
                            type="button"
                            onClick={() => handleCountrySelect(country)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#2d3748] transition-colors text-left"
                        >
                            <img
                                src={country.flag}
                                alt={`${country.name} flag`}
                                className="w-8 h-5 object-cover rounded-sm border border-gray-600 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                                <div className="text-white text-sm font-medium truncate">
                                    {country.name}
                                </div>
                                <div className="text-gray-400 text-xs">
                                    {country.dialCode}
                                </div>
                            </div>
                        </button>
                    ))}
                </div>,
                document.body
            )}

            {/* Click outside to close dropdown */}
            {isOpen && (
                <div
                    className="fixed inset-0"
                    style={{ zIndex: 9998 }}
                    onClick={() => setIsOpen(false)}
                />
            )}
        </div>
    );
}