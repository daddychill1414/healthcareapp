import mongoose, { Schema, models } from 'mongoose';

export interface IAudioFile {
    _id: string;
    conversationId: string;
    messageId?: string;
    filename: string;
    path: string;
    mimeType: string;
    duration?: number;
    size: number;
    timestamp: Date;
}

const AudioFileSchema = new Schema<IAudioFile>(
    {
        conversationId: {
            type: String,
            required: true,
            index: true,
        },
        messageId: {
            type: String,
            required: false,
        },
        filename: {
            type: String,
            required: true,
        },
        path: {
            type: String,
            required: true,
        },
        mimeType: {
            type: String,
            required: true,
        },
        duration: {
            type: Number,
            required: false,
        },
        size: {
            type: Number,
            required: true,
        },
        timestamp: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: false,
    }
);

export default models.AudioFile || mongoose.model<IAudioFile>('AudioFile', AudioFileSchema);
