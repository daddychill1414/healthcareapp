'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface Message {
    id: string;
    role: 'doctor' | 'patient';
    originalText: string;
    translatedText: string;
    timestamp: Date;
}

interface MedicalSummary {
    summary: string;
    symptoms: string[];
    diagnoses: string[];
    medications: string[];
    followUps: string[];
}

export default function PrintSummaryPage() {
    const params = useParams();
    const conversationId = params.id as string;

    const [messages, setMessages] = useState<Message[]>([]);
    const [summary, setSummary] = useState<MedicalSummary | null>(null);
    const [conversationInfo, setConversationInfo] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [conversationId]);

    const fetchData = async () => {
        try {
            // Fetch conversation and messages
            const convResponse = await fetch(`/api/conversations/${conversationId}`);
            const convData = await convResponse.json();

            if (convData.success) {
                setMessages(convData.messages);
                setConversationInfo(convData.conversation);
            }

            // Fetch summary
            const summaryResponse = await fetch('/api/summary', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ conversationId }),
            });
            const summaryData = await summaryResponse.json();

            if (summaryData.success) {
                setSummary(summaryData.summary);
            }
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin text-4xl mb-2">📄</div>
                    <p>Loading summary...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white p-8">
            {/* Print Button - Hidden when printing */}
            <div className="mb-6 print:hidden flex gap-4">
                <button onClick={handlePrint} className="btn-primary">
                    🖨️ Print
                </button>
                <Link href={`/chat?conversationId=${conversationId}&role=doctor&language=en`} className="btn-secondary">
                    ← Back to Chat
                </Link>
            </div>

            {/* Summary Document */}
            <div className="max-w-4xl mx-auto bg-white">
                {/* Header */}
                <div className="border-b-2 border-gray-300 pb-6 mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Medical Consultation Summary
                    </h1>
                    <div className="text-sm text-gray-600 space-y-1">
                        <p><strong>Date:</strong> {conversationInfo && new Date(conversationInfo.createdAt).toLocaleString()}</p>
                        <p><strong>Languages:</strong> Doctor ({conversationInfo?.doctorLanguage?.toUpperCase()}) ↔ Patient ({conversationInfo?.patientLanguage?.toUpperCase()})</p>
                        <p><strong>Total Messages:</strong> {messages.length}</p>
                    </div>
                </div>

                {/* AI Summary Section */}
                {summary && (
                    <div className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Clinical Summary</h2>

                        <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-4">
                            <h3 className="font-semibold text-blue-900 mb-2">Overview</h3>
                            <p className="text-gray-800">{summary.summary}</p>
                        </div>

                        {summary.symptoms.length > 0 && (
                            <div className="bg-red-50 border-l-4 border-red-600 p-4 mb-4">
                                <h3 className="font-semibold text-red-900 mb-2">🤒 Symptoms Reported</h3>
                                <ul className="list-disc list-inside space-y-1">
                                    {summary.symptoms.map((symptom, index) => (
                                        <li key={index} className="text-gray-800">{symptom}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {summary.diagnoses.length > 0 && (
                            <div className="bg-purple-50 border-l-4 border-purple-600 p-4 mb-4">
                                <h3 className="font-semibold text-purple-900 mb-2">🩺 Diagnoses / Assessments</h3>
                                <ul className="list-disc list-inside space-y-1">
                                    {summary.diagnoses.map((diagnosis, index) => (
                                        <li key={index} className="text-gray-800">{diagnosis}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {summary.medications.length > 0 && (
                            <div className="bg-green-50 border-l-4 border-green-600 p-4 mb-4">
                                <h3 className="font-semibold text-green-900 mb-2">💊 Medications Prescribed</h3>
                                <ul className="list-disc list-inside space-y-1">
                                    {summary.medications.map((medication, index) => (
                                        <li key={index} className="text-gray-800">{medication}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {summary.followUps.length > 0 && (
                            <div className="bg-yellow-50 border-l-4 border-yellow-600 p-4 mb-4">
                                <h3 className="font-semibold text-yellow-900 mb-2">📅 Follow-up Actions</h3>
                                <ul className="list-disc list-inside space-y-1">
                                    {summary.followUps.map((followUp, index) => (
                                        <li key={index} className="text-gray-800">{followUp}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                {/* Full Transcript */}
                <div className="mb-8">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-4 border-b pb-2">Complete Conversation Transcript</h2>

                    <div className="space-y-4">
                        {messages.map((message, index) => (
                            <div key={message.id} className="border-l-4 pl-4 py-2" style={{
                                borderColor: message.role === 'doctor' ? '#3b82f6' : '#10b981'
                            }}>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-semibold text-sm">
                                        {message.role === 'doctor' ? '👨‍⚕️ Doctor' : '🧑‍🦱 Patient'}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        {new Date(message.timestamp).toLocaleTimeString()}
                                    </span>
                                </div>
                                <p className="text-gray-900">{message.originalText}</p>
                                {message.originalText !== message.translatedText && (
                                    <p className="text-sm text-gray-600 italic mt-1">
                                        Translation: {message.translatedText}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="border-t-2 border-gray-300 pt-4 mt-8 text-center text-sm text-gray-600">
                    <p className="mb-1"><strong>Medical Translator Application</strong></p>
                    <p>Confidential Medical Record - For Authorized Use Only</p>
                    <p className="text-xs mt-1">Generated: {new Date().toLocaleString()}</p>
                </div>
            </div>

            {/* Print-specific styles */}
            <style jsx global>{`
        @media print {
          @page {
            margin: 1cm;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
        </div>
    );
}
