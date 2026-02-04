'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Conversation {
    id: string;
    doctorLanguage: string;
    patientLanguage: string;
    createdAt: string;
}

interface SearchResult {
    id: string;
    conversationId: string;
    role: string;
    originalText: string;
    translatedText: string;
    timestamp: string;
}

export default function HistoryPage() {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        fetchConversations();
    }, []);

    const fetchConversations = async () => {
        try {
            const response = await fetch('/api/conversations');
            const data = await response.json();
            if (data.success) {
                setConversations(data.conversations);
            }
        } catch (error) {
            console.error('Failed to fetch conversations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            setSearchResults([]);
            return;
        }

        setSearching(true);
        try {
            const response = await fetch(`/api/conversations/search?q=${encodeURIComponent(searchQuery)}`);
            const data = await response.json();
            if (data.success) {
                setSearchResults(data.results);
            }
        } catch (error) {
            console.error('Search failed:', error);
        } finally {
            setSearching(false);
        }
    };

    const highlightText = (text: string, query: string) => {
        if (!query) return text;

        const parts = text.split(new RegExp(`(${query})`, 'gi'));
        return (
            <span>
                {parts.map((part, index) =>
                    part.toLowerCase() === query.toLowerCase() ? (
                        <mark key={index} className="bg-yellow-200 dark:bg-yellow-600 px-1 rounded">
                            {part}
                        </mark>
                    ) : (
                        part
                    )
                )}
            </span>
        );
    };

    return (
        <div className="min-h-screen p-4">
            <div className="max-w-6xl mx-auto">
                <header className="mb-8">
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-green-500 bg-clip-text text-transparent">
                            Conversation History
                        </h1>
                        <Link href="/" className="btn-secondary">
                            ← Back to Home
                        </Link>
                    </div>

                    {/* Search Bar */}
                    <div className="card">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                placeholder="Search conversations..."
                                className="input flex-1"
                            />
                            <button onClick={handleSearch} className="btn-primary" disabled={searching}>
                                {searching ? '🔍 Searching...' : '🔍 Search'}
                            </button>
                        </div>
                    </div>
                </header>

                {/* Search Results */}
                {searchResults.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-2xl font-semibold mb-4">Search Results ({searchResults.length})</h2>
                        <div className="space-y-3">
                            {searchResults.map((result) => (
                                <div key={result.id} className="card">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className={`px-2 py-1 text-xs rounded-full ${result.role === 'doctor'
                                                        ? 'bg-primary-100 text-primary-700'
                                                        : 'bg-green-100 text-green-700'
                                                    }`}>
                                                    {result.role}
                                                </span>
                                                <span className="text-sm text-gray-500">
                                                    {new Date(result.timestamp).toLocaleString()}
                                                </span>
                                            </div>
                                            <p className="text-gray-700 dark:text-gray-300 mb-1">
                                                {highlightText(result.originalText, searchQuery)}
                                            </p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                Translation: {result.translatedText}
                                            </p>
                                        </div>
                                        <Link
                                            href={`/chat?conversationId=${result.conversationId}&role=doctor&language=en`}
                                            className="btn-secondary text-sm ml-4"
                                        >
                                            Open Chat
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Conversations List */}
                <div>
                    <h2 className="text-2xl font-semibold mb-4">All Conversations</h2>

                    {loading && (
                        <div className="text-center py-12">
                            <div className="animate-pulse text-4xl mb-2">💬</div>
                            <p className="text-gray-600">Loading conversations...</p>
                        </div>
                    )}

                    {!loading && conversations.length === 0 && (
                        <div className="text-center py-12 card">
                            <p className="text-2xl mb-2">📭</p>
                            <p className="text-gray-600 mb-4">No conversations yet</p>
                            <Link href="/" className="btn-primary">
                                Start a New Conversation
                            </Link>
                        </div>
                    )}

                    <div className="grid gap-4">
                        {conversations.map((conversation) => (
                            <div key={conversation.id} className="card hover:shadow-xl transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="text-2xl">💬</span>
                                            <div>
                                                <p className="font-semibold">
                                                    Doctor ({conversation.doctorLanguage.toUpperCase()}) ↔ Patient ({conversation.patientLanguage.toUpperCase()})
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    {new Date(conversation.createdAt).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <Link
                                        href={`/chat?conversationId=${conversation.id}&role=doctor&language=${conversation.doctorLanguage}`}
                                        className="btn-primary"
                                    >
                                        View Conversation
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
