'use client';

import { useState, useEffect } from 'react';

interface Message {
    id: string;
    role: 'doctor' | 'patient';
    originalText: string;
    translatedText: string;
    sourceLanguage: string;
    targetLanguage: string;
    timestamp: Date;
}

interface TranscriptViewerProps {
    conversationId: string;
    onClose: () => void;
}

export default function TranscriptViewer({ conversationId, onClose }: TranscriptViewerProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [conversationInfo, setConversationInfo] = useState<any>(null);

    useEffect(() => {
        fetchTranscript();
    }, [conversationId]);

    const fetchTranscript = async () => {
        try {
            const response = await fetch(`/api/conversations/${conversationId}`);
            const data = await response.json();

            if (data.success) {
                setMessages(data.messages);
                setConversationInfo(data.conversation);
            }
        } catch (error) {
            console.error('Failed to fetch transcript:', error);
        } finally {
            setLoading(false);
        }
    };

    const downloadTranscript = () => {
        const transcript = messages.map((msg, index) => {
            const time = new Date(msg.timestamp).toLocaleString();
            return `[${time}] ${msg.role.toUpperCase()}:\n${msg.originalText}\n(Translation: ${msg.translatedText})\n`;
        }).join('\n');

        const header = `Medical Conversation Transcript\n`;
        const info = `Started: ${conversationInfo ? new Date(conversationInfo.createdAt).toLocaleString() : 'N/A'}\n`;
        const languages = `Languages: Doctor (${conversationInfo?.doctorLanguage?.toUpperCase()}) ↔ Patient (${conversationInfo?.patientLanguage?.toUpperCase()})\n`;
        const separator = `${'='.repeat(60)}\n\n`;

        const fullText = header + info + languages + separator + transcript;

        const blob = new Blob([fullText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transcript_${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const printTranscript = () => {
        window.print();
    };

    if (loading) {
        return (
            <div className="w-full max-w-4xl mx-auto card">
                <div className="text-center py-12">
                    <div className="animate-spin text-4xl mb-2">📄</div>
                    <p className="text-gray-600">Loading transcript...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-4xl mx-auto">
            <div className="card">
                {/* Header */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-slate-700 print:border-black">
                    <div>
                        <h2 className="text-2xl font-bold mb-1">📄 Conversation Transcript</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            {conversationInfo && new Date(conversationInfo.createdAt).toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Doctor ({conversationInfo?.doctorLanguage?.toUpperCase()}) ↔ Patient ({conversationInfo?.patientLanguage?.toUpperCase()})
                        </p>
                    </div>
                    <div className="flex gap-2 print:hidden">
                        <button onClick={downloadTranscript} className="btn-secondary text-sm">
                            💾 Download
                        </button>
                        <button onClick={printTranscript} className="btn-secondary text-sm">
                            🖨️ Print
                        </button>
                        <button onClick={onClose} className="btn-secondary text-sm">
                            ✕ Close
                        </button>
                    </div>
                </div>

                {/* Messages */}
                <div className="space-y-4 max-h-[600px] overflow-y-auto print:max-h-none">
                    {messages.map((message, index) => (
                        <div
                            key={message.id}
                            className="p-4 rounded-lg border border-gray-200 dark:border-slate-700 print:border-black print:break-inside-avoid"
                        >
                            <div className="flex items-center gap-2 mb-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${message.role === 'doctor'
                                        ? 'bg-primary-100 text-primary-700 print:bg-gray-200'
                                        : 'bg-green-100 text-green-700 print:bg-gray-200'
                                    }`}>
                                    {message.role === 'doctor' ? '👨‍⚕️ Doctor' : '🧑‍🦱 Patient'}
                                </span>
                                <span className="text-xs text-gray-500">
                                    {new Date(message.timestamp).toLocaleTimeString()}
                                </span>
                            </div>

                            <div className="space-y-2">
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">
                                        Original ({message.sourceLanguage.toUpperCase()}):
                                    </p>
                                    <p className="text-gray-900 dark:text-gray-100 print:text-black">
                                        {message.originalText}
                                    </p>
                                </div>

                                {message.originalText !== message.translatedText && (
                                    <div className="pt-2 border-t border-gray-100 dark:border-slate-700 print:border-gray-300">
                                        <p className="text-xs text-gray-500 mb-1">
                                            Translation ({message.targetLanguage.toUpperCase()}):
                                        </p>
                                        <p className="text-gray-700 dark:text-gray-300 italic print:text-black">
                                            {message.translatedText}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-slate-700 text-center text-sm text-gray-500 print:border-black">
                    <p>Total Messages: {messages.length}</p>
                    <p className="text-xs mt-1">Medical Translator App - Confidential</p>
                </div>
            </div>

            {/* Print Styles */}
            <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .card, .card * {
            visibility: visible;
          }
          .card {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            box-shadow: none;
            border: none;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:border-black {
            border-color: black !important;
          }
          .print\\:text-black {
            color: black !important;
          }
        }
      `}</style>
        </div>
    );
}
