import { NextRequest } from 'next/server';
import { createAutonomousModeWrapper } from '@/lib/agent-wrapper';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
    // Create wrapper with autonomous mode configuration
    const wrapper = createAutonomousModeWrapper({
        systemMessage: 'You are a helpful assistant who tells jokes and has a sense of humor',
        includeContext: true // This will include dynamic user context via generateUserContext()
    });

    // The wrapper handles all validation, context injection, and processing
    return wrapper.handleRequest(req);
}


