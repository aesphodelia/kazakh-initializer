import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { messages, model } = body;

        // Get the last message to send to the backend
        const lastMessage = messages[messages.length - 1];

        // Call the external FastAPI backend
        const response = await fetch('http://127.0.0.1:8000/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: lastMessage.content,
                model: model || 'gpt-5-mini', // Default model
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            return NextResponse.json({ error }, { status: response.status });
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Error processing chat request:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
