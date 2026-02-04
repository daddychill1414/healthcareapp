import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Message from '@/lib/models/Message';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        await dbConnect();

        const searchParams = request.nextUrl.searchParams;
        const query = searchParams.get('q');

        if (!query) {
            return NextResponse.json(
                { success: false, error: 'Search query required' },
                { status: 400 }
            );
        }

        // MongoDB text search
        const messages = await Message.find(
            { $text: { $search: query } },
            { score: { $meta: 'textScore' } }
        )
            .sort({ score: { $meta: 'textScore' } })
            .limit(50)
            .lean();

        return NextResponse.json({
            success: true,
            results: messages.map((msg: any) => ({
                id: msg._id.toString(),
                conversationId: msg.conversationId,
                role: msg.role,
                originalText: msg.originalText,
                translatedText: msg.translatedText,
                timestamp: msg.timestamp,
            })),
        });
    } catch (error) {
        console.error('Error searching conversations:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to search conversations' },
            { status: 500 }
        );
    }
}
