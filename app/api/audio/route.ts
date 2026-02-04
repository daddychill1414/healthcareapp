import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import dbConnect from '@/lib/mongodb';
import AudioFile from '@/lib/models/AudioFile';

export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const formData = await request.formData();
        const file = formData.get('audio') as File;
        const conversationId = formData.get('conversationId') as string;
        const messageId = formData.get('messageId') as string | null;

        if (!file || !conversationId) {
            return NextResponse.json(
                { success: false, error: 'Audio file and conversation ID required' },
                { status: 400 }
            );
        }

        // Create uploads directory if it doesn't exist
        const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
        try {
            await mkdir(uploadsDir, { recursive: true });
        } catch (err) {
            // Directory might already exist
        }

        // Generate unique filename
        const timestamp = Date.now();
        const filename = `audio_${timestamp}_${file.name}`;
        const filepath = path.join(uploadsDir, filename);

        // Convert file to buffer and save
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        await writeFile(filepath, buffer);

        // Save metadata to database
        const audioFile = await AudioFile.create({
            conversationId,
            messageId: messageId || undefined,
            filename,
            path: `/uploads/${filename}`,
            mimeType: file.type,
            size: file.size,
            timestamp: new Date(),
        });

        return NextResponse.json({
            success: true,
            audio: {
                id: audioFile._id.toString(),
                filename: audioFile.filename,
                path: audioFile.path,
                mimeType: audioFile.mimeType,
                size: audioFile.size,
            },
        });
    } catch (error) {
        console.error('Error uploading audio:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to upload audio' },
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

        const audioFiles = await AudioFile.find({ conversationId })
            .sort({ timestamp: 1 })
            .lean();

        return NextResponse.json({
            success: true,
            files: audioFiles.map((file: any) => ({
                id: file._id.toString(),
                filename: file.filename,
                path: file.path,
                mimeType: file.mimeType,
                size: file.size,
                timestamp: file.timestamp,
            })),
        });
    } catch (error) {
        console.error('Error fetching audio files:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch audio files' },
            { status: 500 }
        );
    }
}
