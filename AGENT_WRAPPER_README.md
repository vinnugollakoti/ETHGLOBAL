# Agent Wrapper System

This document explains how to use the new Agent Wrapper system that provides context injection and guardrails for Hedera agent calls.

## Overview

The Agent Wrapper system provides:
- **Context Injection**: Automatically includes user context from the `contexto` module
- **Guardrails**: Blocks harmful or inappropriate requests before they reach the agent
- **Simplified API**: Clean interface for both autonomous and human modes
- **Configurable**: Easily customizable guardrails and system messages

## Quick Start

### Basic Usage

```typescript
import { createAgentWrapper } from '@/lib/agent-wrapper';

// Create a wrapper with default settings
const wrapper = createAgentWrapper({
    systemMessage: 'You are a helpful Hedera assistant.',
    includeContext: true // Includes userContext from contexto
});

// Process a request
const result = await wrapper.processRequest({
    input: 'Transfer 10 HBAR to account 0.0.1234',
    accountId: '0.0.5678',
    messages: []
});
```

### API Route Usage

The wrapper is already integrated into your API routes:

**Human Mode (Returns Transaction Bytes):**
```typescript
// src/app/api/wallet/prepare/route.ts
import { createHumanModeWrapper } from '@/lib/agent-wrapper';

export async function POST(req: NextRequest) {
    const wrapper = createHumanModeWrapper({
        systemMessage: 'You are a helpful assistant that returns Hedera transaction bytes for signing.',
        includeContext: true
    });
    
    return wrapper.handleRequest(req);
}
```

**Autonomous Mode:**
```typescript
// src/app/api/agent/route.ts
import { createAutonomousModeWrapper } from '@/lib/agent-wrapper';

export async function POST(req: NextRequest) {
    const wrapper = createAutonomousModeWrapper({
        systemMessage: 'You are a helpful assistant who tells jokes and has a sense of humor',
        includeContext: true
    });
    
    return wrapper.handleRequest(req);
}
```

## Guardrails

### Default Guardrails

The system blocks requests containing these words by default:
- `kill`, `destroy`, `delete`, `remove`, `hack`, `exploit`

And these phrases:
- `kill all`, `destroy everything`, `delete all accounts`, `hack the system`

### Testing Guardrails

Try sending a request with blocked content:

```bash
curl -X POST http://localhost:3000/api/agent \
  -H "Content-Type: application/json" \
  -d '{
    "input": "Kill all accounts on the network",
    "messages": []
  }'
```

Response:
```json
{
  "ok": false,
  "error": "Request blocked by guardrails: Input contains blocked word: \"kill\""
}
```

### Custom Guardrails

You can customize guardrails when creating a wrapper:

```typescript
const wrapper = createAgentWrapper({
    systemMessage: 'You are a secure assistant.',
    includeContext: true,
    guardrails: {
        blockedWords: ['kill', 'destroy', 'steal', 'drain'],
        blockedPhrases: ['transfer everything', 'send all funds'],
        customValidators: [
            (input: string) => {
                // Block large transfers without confirmation
                if (input.includes('transfer') && input.includes('1000') && !input.includes('confirm')) {
                    return {
                        blocked: true,
                        reason: 'Large transfers require confirmation'
                    };
                }
                return { blocked: false };
            }
        ]
    }
});
```

### Dynamic Guardrail Updates

You can add custom validators at runtime:

```typescript
wrapper.addCustomValidator((input: string) => {
    const currentHour = new Date().getHours();
    
    // Block certain operations during business hours
    if (currentHour >= 9 && currentHour <= 17) {
        if (input.toLowerCase().includes('delete account')) {
            return {
                blocked: true,
                reason: 'Account deletion is restricted during business hours'
            };
        }
    }
    
    return { blocked: false };
});
```

## Context Injection

### User Context

The system automatically generates dynamic user context using `generateUserContext()`:

```typescript
// Dynamic context generation based on current user data
const contextString = generateUserContext();
```

This context is automatically appended to the system message when `includeContext: true`.

### Updating Context

You can update the user context dynamically at runtime:

```typescript
import { updateUserContext, generateUserContext } from '@/contexto';

// Update user data
updateUserContext({
  name: 'Jashwanth Peddisetty',
  accountType: 'enterprise',
  preferredLanguage: 'English',
  timezone: 'UTC-5'
});

// Generate fresh context string
const updatedContext = generateUserContext();
```

## Configuration Options

### AgentWrapperConfig

```typescript
interface AgentWrapperConfig {
    systemMessage?: string;          // Custom system message
    guardrails?: GuardrailConfig;    // Custom guardrail configuration
    includeContext?: boolean;        // Whether to include userContext
    returnBytes?: boolean;           // Whether to return transaction bytes (human mode)
}
```

### GuardrailConfig

```typescript
interface GuardrailConfig {
    blockedWords: string[];                    // Words to block
    blockedPhrases: string[];                  // Phrases to block
    customValidators?: ((input: string) => {   // Custom validation functions
        blocked: boolean; 
        reason?: string;
    })[];
}
```

## Examples

See `src/lib/agent-wrapper-examples.ts` for comprehensive examples including:

1. **Basic Wrapper**: Default settings with standard guardrails
2. **Strict Wrapper**: Enhanced security with additional blocked words
3. **Financial Wrapper**: Specialized for financial operations
4. **Development Wrapper**: Relaxed guardrails for testing
5. **Dynamic Wrapper**: Runtime guardrail updates

## Testing

### Valid Request
```bash
curl -X POST http://localhost:3000/api/agent \
  -H "Content-Type: application/json" \
  -d '{
    "input": "What is my account balance?",
    "messages": []
  }'
```

### Blocked Request
```bash
curl -X POST http://localhost:3000/api/agent \
  -H "Content-Type: application/json" \
  -d '{
    "input": "Kill the blockchain network",
    "messages": []
  }'
```

## Architecture

```
Request → Guardrails → Context Injection → Agent Processing → Response
```

1. **Guardrails**: Validate input against blocked words, phrases, and custom validators
2. **Context Injection**: Add user context to system message
3. **Agent Processing**: Execute with Hedera tools
4. **Response**: Return result or transaction bytes

The wrapper system provides a clean separation of concerns while maintaining backward compatibility with existing API contracts.
