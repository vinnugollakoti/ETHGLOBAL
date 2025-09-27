import { NextRequest } from 'next/server';
import { PrepareSchema } from '@/lib/api-utils';
import { createHumanModeWrapper } from '@/lib/agent-wrapper';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
    // Create wrapper with human mode configuration (returns transaction bytes)
    const wrapper = createHumanModeWrapper({
        systemMessage: 'You are a helpful assistant that returns Hedera transaction bytes for signing.',
        includeContext: true // This will include dynamic user context via generateUserContext()
    });

    // The wrapper handles all validation, context injection, and processing
    return wrapper.handleRequest(req);
}


