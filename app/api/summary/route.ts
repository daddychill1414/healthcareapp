import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Message from '@/lib/models/Message';
import { generateMedicalSummary } from '@/lib/services/summarizer';

export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const body = await request.json();
        const { conversationId } = body;

        if (!conversationId) {
            return NextResponse.json(
                { success: false, error: 'Conversation ID required' },
                { status: 400 }
            );
        }

        // Get all messages from the conversation
        const messages = await Message.find({ conversationId })
            .sort({ timestamp: 1 })
            .lean();

        if (messages.length === 0) {
            return NextResponse.json(
                { success: false, error: 'No messages found in conversation' },
                { status: 404 }
            );
        }

        // Format messages for the summarizer
        const formattedMessages = messages.map((msg: any) => ({
            role: msg.role,
            text: msg.originalText,
        }));

        // Generate summary
        const summary = await generateMedicalSummary(formattedMessages);

        return NextResponse.json({
            success: true,
            summary,
        });
    } catch (error) {
        console.error('Error generating summary:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to generate summary' },
            { status: 500 }
        );
    }
}
