import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Conversation from '@/lib/models/Conversation';
import Message from '@/lib/models/Message';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await dbConnect();

        const { id } = params;

        const conversation = await Conversation.findById(id).lean() as any;

        if (!conversation) {
            return NextResponse.json(
                { success: false, error: 'Conversation not found' },
                { status: 404 }
            );
        }

        const messages = await Message.find({ conversationId: id })
            .sort({ timestamp: 1 })
            .lean();

        return NextResponse.json({
            success: true,
            conversation: {
                id: conversation._id.toString(),
                doctorLanguage: conversation.doctorLanguage,
                patientLanguage: conversation.patientLanguage,
                createdAt: conversation.createdAt,
                updatedAt: conversation.updatedAt,
            },
            messages: messages.map((msg: any) => ({
                id: msg._id.toString(),
                role: msg.role,
                originalText: msg.originalText,
                translatedText: msg.translatedText,
                sourceLanguage: msg.sourceLanguage,
                targetLanguage: msg.targetLanguage,
                audioFileId: msg.audioFileId,
                timestamp: msg.timestamp,
            })),
        });
    } catch (error) {
        console.error('Error fetching conversation:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch conversation' },
            { status: 500 }
        );
    }
}
