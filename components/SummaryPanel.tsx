'use client';

import { useState, useEffect } from 'react';

interface SummaryPanelProps {
    conversationId: string;
    onClose: () => void;
}

interface MedicalSummary {
    summary: string;
    symptoms: string[];
    diagnoses: string[];
    medications: string[];
    followUps: string[];
}

export default function SummaryPanel({ conversationId, onClose }: SummaryPanelProps) {
    const [summary, setSummary] = useState<MedicalSummary | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        generateSummary();
    }, [conversationId]);

    const generateSummary = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/summary', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ conversationId }),
            });

            const data = await response.json();
            if (data.success) {
                setSummary(data.summary);
            } else {
                setError(data.error || 'Failed to generate summary');
            }
        } catch (err) {
            setError('Failed to generate summary');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-80 flex-shrink-0">
            <div className="card h-full">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold">📊 Medical Summary</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        ✕
                    </button>
                </div>

                {loading && (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin text-4xl">⏳</div>
                        <p className="ml-3 text-gray-600">Generating summary...</p>
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                        {error}
                    </div>
                )}

                {summary && !loading && (
                    <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-12rem)]">
                        <div>
                            <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Overview</h4>
                            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                                {summary.summary}
                            </p>
                        </div>

                        {summary.symptoms.length > 0 && (
                            <div>
                                <h4 className="font-semibold text-red-600 mb-2 flex items-center gap-2">
                                    🤒 Symptoms
                                </h4>
                                <ul className="list-disc list-inside space-y-1">
                                    {summary.symptoms.map((symptom, index) => (
                                        <li key={index} className="text-sm text-gray-700 dark:text-gray-300">
                                            {symptom}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {summary.diagnoses.length > 0 && (
                            <div>
                                <h4 className="font-semibold text-blue-600 mb-2 flex items-center gap-2">
                                    🩺 Diagnoses
                                </h4>
                                <ul className="list-disc list-inside space-y-1">
                                    {summary.diagnoses.map((diagnosis, index) => (
                                        <li key={index} className="text-sm text-gray-700 dark:text-gray-300">
                                            {diagnosis}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {summary.medications.length > 0 && (
                            <div>
                                <h4 className="font-semibold text-green-600 mb-2 flex items-center gap-2">
                                    💊 Medications
                                </h4>
                                <ul className="list-disc list-inside space-y-1">
                                    {summary.medications.map((medication, index) => (
                                        <li key={index} className="text-sm text-gray-700 dark:text-gray-300">
                                            {medication}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {summary.followUps.length > 0 && (
                            <div>
                                <h4 className="font-semibold text-purple-600 mb-2 flex items-center gap-2">
                                    📅 Follow-up Actions
                                </h4>
                                <ul className="list-disc list-inside space-y-1">
                                    {summary.followUps.map((followUp, index) => (
                                        <li key={index} className="text-sm text-gray-700 dark:text-gray-300">
                                            {followUp}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <button
                            onClick={generateSummary}
                            className="w-full btn-secondary text-sm mt-4"
                        >
                            🔄 Regenerate
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
