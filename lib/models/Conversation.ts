import mongoose, { Schema, models } from 'mongoose';

export interface IConversation {
    _id: string;
    doctorLanguage: string;
    patientLanguage: string;
    createdAt: Date;
    updatedAt: Date;
}

const ConversationSchema = new Schema<IConversation>(
    {
        doctorLanguage: {
            type: String,
            required: true,
            default: 'en',
        },
        patientLanguage: {
            type: String,
            required: true,
            default: 'es',
        },
    },
    {
        timestamps: true,
    }
);

export default models.Conversation || mongoose.model<IConversation>('Conversation', ConversationSchema);
