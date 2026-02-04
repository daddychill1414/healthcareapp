'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import AudioRecorder from '@/components/AudioRecorder';
import SummaryPanel from '@/components/SummaryPanel';
import TranscriptViewer from '@/components/TranscriptViewer';

interface Message {
    id: string;
    role: 'doctor' | 'patient';
    originalText: string;
    translatedText: string;
    timestamp: Date;
    audioFileId?: string;
}

function ChatContent() {
    const searchParams = useSearchParams();
    const role = searchParams.get('role') as 'doctor' | 'patient';
    const language = searchParams.get('language') || 'en';

    const [conversationId, setConversationId] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(false);
    const [showSummary, setShowSummary] = useState(false);
    const [showTranscript, setShowTranscript] = useState(false);
    const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const otherRole = role === 'doctor' ? 'patient' : 'doctor';
    const targetLanguage = role === 'doctor' ? (searchParams.get('patientLang') || 'es') : 'en';

    useEffect(() => {
        const createOrJoinConversation = async () => {
            try {
                // First, try to find an existing active conversation
                const listResponse = await fetch('/api/conversations');
                const listData = await listResponse.json();

                if (listData.success && listData.conversations && listData.conversations.length > 0) {
                    // Join the most recent conversation
                    const latestConversation = listData.conversations[0];
                    setConversationId(latestConversation.id);
                    console.log('Joined existing conversation:', latestConversation.id);
                    return;
                }

                // If no conversation exists, create a new one
                const response = await fetch('/api/conversations', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        doctorLanguage: 'en',
                        patientLanguage: 'es',
                    }),
                });
                const data = await response.json();
                if (data.success) {
                    setConversationId(data.conversation.id);
                    console.log('Created new conversation:', data.conversation.id);
                }
            } catch (error) {
                console.error('Failed to create/join conversation:', error);
            }
        };

        createOrJoinConversation();
    }, []); // Remove role and language dependencies to prevent recreation

    useEffect(() => {
        // Only auto-scroll if shouldAutoScroll is true
        if (shouldAutoScroll) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, shouldAutoScroll]);

    useEffect(() => {
        if (!conversationId) return;

        const interval = setInterval(async () => {
            try {
                const response = await fetch(`/api/messages?conversationId=${conversationId}`);
                const data = await response.json();
                if (data.success) {
                    setMessages(data.messages);
                    // Don't auto-scroll when polling for messages
                    setShouldAutoScroll(false);
                }
            } catch (error) {
                console.error('Failed to fetch messages:', error);
            }
        }, 2000);

        return () => clearInterval(interval);
    }, [conversationId]);

    const sendMessage = async () => {
        if (!inputText.trim() || !conversationId) return;

        setLoading(true);
        try {
            const response = await fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    conversationId,
                    role,
                    text: inputText,
                    sourceLanguage: language,
                    targetLanguage,
                }),
            });

            const data = await response.json();
            if (data.success) {
                setMessages([...messages, data.message]);
                setInputText('');
                // Enable auto-scroll when user sends a message
                setShouldAutoScroll(true);
            }
        } catch (error) {
            console.error('Failed to send message:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
            {/* Fixed Header */}
            <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
                <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="text-xl font-bold text-blue-600 hover:text-blue-700">
                            🏥 Medical Translator
                        </Link>
                        <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${role === 'doctor' ? 'bg-primary-100 text-primary-700' : 'bg-green-100 text-green-700'
                                }`}>
                                {role === 'doctor' ? '👨‍⚕️ Doctor' : '🧑‍🦱 Patient'}
                            </span>
                            <span className="text-sm text-gray-600">
                                Speaking {language.toUpperCase()}
                            </span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setShowTranscript(!showTranscript)}
                            className="btn-secondary text-sm"
                            disabled={messages.length === 0}
                        >
                            📄 Transcript
                        </button>
                        <button
                            onClick={() => setShowSummary(!showSummary)}
                            className="btn-secondary text-sm"
                            disabled={messages.length === 0}
                        >
                            📊 Summary
                        </button>
                        {conversationId && messages.length > 0 && (
                            <Link
                                href={`/summary/${conversationId}`}
                                target="_blank"
                                className="btn-secondary text-sm"
                            >
                                🖨️ Print Summary
                            </Link>
                        )}
                        <Link href="/history" className="btn-secondary text-sm">
                            📜 History
                        </Link>
                    </div>
                </div>
            </header>

            <div className="flex-1 flex max-w-6xl w-full mx-auto p-4 gap-4">
                {showTranscript && conversationId ? (
                    <TranscriptViewer
                        conversationId={conversationId}
                        onClose={() => setShowTranscript(false)}
                    />
                ) : (
                    <div className="flex-1 flex flex-col">
                        <div className="card flex-1 flex flex-col overflow-hidden">
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {messages.length === 0 && (
                                    <div className="text-center text-gray-500 dark:text-gray-400 py-12">
                                        <p className="text-lg mb-2">👋 Start the conversation</p>
                                        <p className="text-sm">Messages will be automatically translated</p>
                                    </div>
                                )}

                                {messages.map((message) => (
                                    <div
                                        key={message.id}
                                        className={`flex ${message.role === role ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`max-w-[70%] ${message.role === 'doctor'
                                            ? 'message-doctor text-white'
                                            : 'message-patient text-white'
                                            } rounded-2xl p-4 shadow-lg`}>
                                            <div className="text-sm opacity-90 mb-1">
                                                {message.role === role ? 'You' : otherRole.charAt(0).toUpperCase() + otherRole.slice(1)}
                                            </div>
                                            <div className="text-base leading-relaxed">
                                                {message.role === role ? message.originalText : message.translatedText}
                                            </div>
                                            {message.role !== role && message.originalText !== message.translatedText && (
                                                <div className="text-xs opacity-75 mt-2 pt-2 border-t border-white/30">
                                                    Original: {message.originalText}
                                                </div>
                                            )}
                                            <div className="text-xs opacity-75 mt-1">
                                                {new Date(message.timestamp).toLocaleTimeString()}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="border-t border-gray-200 dark:border-slate-700 p-4">
                                <div className="flex gap-2">
                                    <AudioRecorder conversationId={conversationId} />
                                    <input
                                        type="text"
                                        value={inputText}
                                        onChange={(e) => setInputText(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        placeholder="Type your message..."
                                        className="input flex-1"
                                        disabled={!conversationId || loading}
                                    />
                                    <button
                                        onClick={sendMessage}
                                        disabled={!conversationId || loading || !inputText.trim()}
                                        className="btn-primary"
                                    >
                                        {loading ? '⏳' : '📤 Send'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {showSummary && conversationId && !showTranscript && (
                    <SummaryPanel
                        conversationId={conversationId}
                        onClose={() => setShowSummary(false)}
                    />
                )}
            </div>
        </div>
    );
}

export default function ChatPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        }>
            <ChatContent />
        </Suspense>
    );
}
