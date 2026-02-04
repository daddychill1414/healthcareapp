import mongoose, { Schema, models } from 'mongoose';

export interface IMessage {
    _id: string;
    conversationId: string;
    role: 'doctor' | 'patient';
    originalText: string;
    translatedText: string;
    sourceLanguage: string;
    targetLanguage: string;
    audioFileId?: string;
    timestamp: Date;
}

const MessageSchema = new Schema<IMessage>(
    {
        conversationId: {
            type: String,
            required: true,
            index: true,
        },
        role: {
            type: String,
            enum: ['doctor', 'patient'],
            required: true,
        },
        originalText: {
            type: String,
            required: true,
        },
        translatedText: {
            type: String,
            required: true,
        },
        sourceLanguage: {
            type: String,
            required: true,
        },
        targetLanguage: {
            type: String,
            required: true,
        },
        audioFileId: {
            type: String,
            required: false,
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

// Create text index for search
MessageSchema.index({ originalText: 'text', translatedText: 'text' });

export default models.Message || mongoose.model<IMessage>('Message', MessageSchema);
