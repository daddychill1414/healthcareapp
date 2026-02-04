import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Message from '@/lib/models/Message';
import { translateText } from '@/lib/services/translator';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const body = await request.json();
        const { conversationId, role, text, sourceLanguage, targetLanguage } = body;

        if (!conversationId || !role || !text || !sourceLanguage || !targetLanguage) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Translate the message
        const { translatedText } = await translateText(text, targetLanguage, sourceLanguage);

        // Save the message
        const message = await Message.create({
            conversationId,
            role,
            originalText: text,
            translatedText,
            sourceLanguage,
            targetLanguage,
            timestamp: new Date(),
        });

        return NextResponse.json({
            success: true,
            message: {
                id: message._id.toString(),
                conversationId: message.conversationId,
                role: message.role,
                originalText: message.originalText,
                translatedText: message.translatedText,
                sourceLanguage: message.sourceLanguage,
                targetLanguage: message.targetLanguage,
                timestamp: message.timestamp,
            },
        });
    } catch (error) {
        console.error('Error creating message:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create message' },
            { status: 500 }
        );
    }
}

export async function GET(request: NextRequest) {
    try {
        await dbConnect();

        const searchParams = request.nextUrl.searchParams;
        const conversationId = searchParams.get('conversationId');

        if (!conversationId) {
            return NextResponse.json(
                { success: false, error: 'Conversation ID required' },
                { status: 400 }
            );
        }

        const messages = await Message.find({ conversationId })
            .sort({ timestamp: 1 })
            .lean();

        return NextResponse.json({
            success: true,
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
        console.error('Error fetching messages:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch messages' },
            { status: 500 }
        );
    }
}
