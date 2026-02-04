'use client';

import { useState, useRef } from 'react';

interface AudioRecorderProps {
    conversationId: string | null;
}

export default function AudioRecorder({ conversationId }: AudioRecorderProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [audioURL, setAudioURL] = useState<string | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const url = URL.createObjectURL(audioBlob);
                setAudioURL(url);

                // Upload to server
                if (conversationId) {
                    await uploadAudio(audioBlob);
                }

                // Stop all tracks
                stream.getTracks().forEach((track) => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
        } catch (error) {
            console.error('Error starting recording:', error);
            alert('Failed to access microphone. Please grant permission.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const uploadAudio = async (audioBlob: Blob) => {
        try {
            const formData = new FormData();
            formData.append('audio', audioBlob, `recording_${Date.now()}.webm`);
            formData.append('conversationId', conversationId || '');

            const response = await fetch('/api/audio', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();
            if (data.success) {
                console.log('Audio uploaded successfully:', data.audio);
            }
        } catch (error) {
            console.error('Failed to upload audio:', error);
        }
    };

    return (
        <div className="flex items-center gap-2">
            {isRecording ? (
                <button
                    onClick={stopRecording}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors recording-indicator"
                >
                    ⏹️ Stop Recording
                </button>
            ) : (
                <button
                    onClick={startRecording}
                    disabled={!conversationId}
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                    🎤 Record
                </button>
            )}

            {audioURL && (
                <div className="flex items-center gap-2">
                    <audio src={audioURL} controls className="h-10" />
                </div>
            )}
        </div>
    );
}
