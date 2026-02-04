import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Conversation from '@/lib/models/Conversation';

export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const body = await request.json();
        const { doctorLanguage, patientLanguage } = body;

        const conversation = await Conversation.create({
            doctorLanguage: doctorLanguage || 'en',
            patientLanguage: patientLanguage || 'es',
        });

        return NextResponse.json({
            success: true,
            conversation: {
                id: conversation._id.toString(),
                doctorLanguage: conversation.doctorLanguage,
                patientLanguage: conversation.patientLanguage,
                createdAt: conversation.createdAt,
            },
        });
    } catch (error) {
        console.error('Error creating conversation:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create conversation' },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        await dbConnect();

        const conversations = await Conversation.find()
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        return NextResponse.json({
            success: true,
            conversations: conversations.map((conv: any) => ({
                id: conv._id.toString(),
                doctorLanguage: conv.doctorLanguage,
                patientLanguage: conv.patientLanguage,
                createdAt: conv.createdAt,
                updatedAt: conv.updatedAt,
            })),
        });
    } catch (error) {
        console.error('Error fetching conversations:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch conversations' },
            { status: 500 }
        );
    }
}
