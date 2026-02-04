'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
    const [role, setRole] = useState<'doctor' | 'patient' | null>(null);
    const [language, setLanguage] = useState('en');

    const languages = [
        { code: 'en', name: 'English', flag: '🇺🇸' },
        { code: 'es', name: 'Spanish', flag: '🇪🇸' },
        { code: 'fr', name: 'French', flag: '🇫🇷' },
        { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
        { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
        { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
    ];

    return (
        <main className="min-h-screen flex items-center justify-center p-6" style={{ background: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%)' }}>
            <div className="max-w-3xl w-full">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-3 mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-3xl shadow-md">
                            🏥
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold mb-3 text-gray-900" style={{ letterSpacing: '-0.02em' }}>
                        Medical Translator
                    </h1>
                    <p className="text-lg text-gray-600 max-w-lg mx-auto">
                        Breaking language barriers in healthcare with real-time AI translation
                    </p>
                </div>

                {/* Main Card */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-6 text-gray-900">Get Started</h2>

                    {/* Role Selection */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-3">I am a:</label>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => setRole('doctor')}
                                className={`p-6 rounded-xl border-2 transition-all duration-200 text-left ${role === 'doctor'
                                        ? 'border-blue-500 bg-blue-50'
                                        : 'border-gray-200 hover:border-gray-300 bg-white'
                                    }`}
                            >
                                <div className="text-3xl mb-2">👨‍⚕️</div>
                                <div className="font-semibold text-gray-900">Doctor</div>
                                <div className="text-xs text-gray-500 mt-1">Healthcare professional</div>
                            </button>

                            <button
                                onClick={() => setRole('patient')}
                                className={`p-6 rounded-xl border-2 transition-all duration-200 text-left ${role === 'patient'
                                        ? 'border-green-500 bg-green-50'
                                        : 'border-gray-200 hover:border-gray-300 bg-white'
                                    }`}
                            >
                                <div className="text-3xl mb-2">🧑‍🦱</div>
                                <div className="font-semibold text-gray-900">Patient</div>
                                <div className="text-xs text-gray-500 mt-1">Receiving care</div>
                            </button>
                        </div>
                    </div>

                    {/* Language Selection */}
                    <div className="mb-8">
                        <label className="block text-sm font-medium text-gray-700 mb-3">My language:</label>
                        <div className="relative">
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="input w-full appearance-none pr-10"
                                style={{ cursor: 'pointer' }}
                            >
                                {languages.map((lang) => (
                                    <option key={lang.code} value={lang.code}>
                                        {lang.flag} {lang.name}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                ▼
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                        <Link
                            href={role && language ? `/chat?role=${role}&language=${language}` : '#'}
                            className={`flex-1 text-center btn-primary ${!role || !language ? 'pointer-events-none' : ''
                                }`}
                            onClick={(e) => {
                                if (!role || !language) e.preventDefault();
                            }}
                        >
                            Start Conversation →
                        </Link>
                        <Link href="/history" className="btn-secondary">
                            📜 History
                        </Link>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 text-center">
                    <div className="inline-flex items-center gap-6 text-sm text-gray-500">
                        <span className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            AI-Powered
                        </span>
                        <span className="flex items-center gap-2">
                            🔒 Secure
                        </span>
                        <span className="flex items-center gap-2">
                            🌍 6 Languages
                        </span>
                    </div>
                </div>
            </div>
        </main>
    );
}
