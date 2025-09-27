/**
 * Example usage of the AgentWrapper
 * 
 * This file demonstrates various ways to use the agent wrapper
 * with different configurations for context injection and guardrails.
 */

import { 
    AgentWrapper, 
    createAgentWrapper, 
    createHumanModeWrapper, 
    createAutonomousModeWrapper 
} from './agent-wrapper';

// Example 1: Basic wrapper with default settings
export function createBasicWrapper() {
    return createAgentWrapper({
        systemMessage: 'You are a helpful Hedera blockchain assistant.',
        includeContext: true, // Includes dynamic user context via generateUserContext()
        // Uses default guardrails (blocks 'kill', 'destroy', etc.)
    });
}

// Example 2: Custom guardrails configuration
export function createStrictWrapper() {
    return createAgentWrapper({
        systemMessage: 'You are a secure Hedera assistant with strict safety measures.',
        includeContext: true,
        guardrails: {
            blockedWords: [
                'kill', 'destroy', 'delete', 'remove', 'hack', 'exploit',
                'steal', 'drain', 'attack', 'malicious', 'vulnerable'
            ],
            blockedPhrases: [
                'kill all accounts',
                'destroy everything',
                'delete all tokens',
                'hack the network',
                'steal funds',
                'drain wallet'
            ],
            customValidators: [
                // Block requests containing suspicious patterns
                (input: string) => {
                    const suspiciousPatterns = [
                        /transfer.*all.*funds/i,
                        /empty.*account/i,
                        /maximum.*amount/i
                    ];
                    
                    for (const pattern of suspiciousPatterns) {
                        if (pattern.test(input)) {
                            return {
                                blocked: true,
                                reason: 'Input contains suspicious financial pattern'
                            };
                        }
                    }
                    return { blocked: false };
                },
                // Block requests with excessive uppercase (shouting)
                (input: string) => {
                    const uppercaseRatio = (input.match(/[A-Z]/g) || []).length / input.length;
                    if (uppercaseRatio > 0.5 && input.length > 10) {
                        return {
                            blocked: true,
                            reason: 'Input contains excessive uppercase letters'
                        };
                    }
                    return { blocked: false };
                }
            ]
        }
    });
}

// Example 3: Wrapper for financial operations with enhanced context
export function createFinancialWrapper() {
    return createAgentWrapper({
        systemMessage: `You are a financial assistant for Hedera blockchain operations.
        
Important guidelines:
- Always confirm transaction details before processing
- Warn users about large transfers
- Suggest gas fee optimization when appropriate
- Never process transactions without explicit user confirmation`,
        
        includeContext: true,
        guardrails: {
            blockedWords: ['kill', 'destroy', 'hack', 'exploit', 'drain'],
            blockedPhrases: [
                'transfer everything',
                'send all funds',
                'empty my account',
                'maximum transfer'
            ],
            customValidators: [
                // Block large transfer requests without explicit confirmation
                (input: string) => {
                    const largeAmountPatterns = [
                        /transfer\s+(\d+)\s+hbar/i,
                        /send\s+(\d+)\s+hbar/i
                    ];
                    
                    for (const pattern of largeAmountPatterns) {
                        const match = pattern.exec(input);
                        if (match && parseInt(match[1]) > 1000) {
                            if (!input.toLowerCase().includes('confirm') && 
                                !input.toLowerCase().includes('yes')) {
                                return {
                                    blocked: true,
                                    reason: 'Large transfers require explicit confirmation. Please add "confirm" to your request.'
                                };
                            }
                        }
                    }
                    return { blocked: false };
                }
            ]
        }
    });
}

// Example 4: Development/Testing wrapper with relaxed guardrails
export function createDevWrapper() {
    return createAgentWrapper({
        systemMessage: 'You are a development assistant for Hedera testnet operations.',
        includeContext: true,
        guardrails: {
            blockedWords: ['hack', 'exploit'], // Minimal restrictions for testing
            blockedPhrases: ['hack the mainnet'],
            customValidators: [
                // Only block obviously malicious requests
                (input: string) => {
                    if (input.toLowerCase().includes('mainnet') && 
                        (input.toLowerCase().includes('attack') || 
                         input.toLowerCase().includes('exploit'))) {
                        return {
                            blocked: true,
                            reason: 'Mainnet attacks are not allowed'
                        };
                    }
                    return { blocked: false };
                }
            ]
        }
    });
}

// Example 5: Usage with dynamic guardrail updates
export function createDynamicWrapper() {
    const wrapper = createAgentWrapper({
        systemMessage: 'You are an adaptive Hedera assistant.',
        includeContext: true
    });

    // Add custom validator at runtime
    wrapper.addCustomValidator((input: string) => {
        const currentHour = new Date().getHours();
        
        // Block certain operations during business hours (9 AM - 5 PM)
        if (currentHour >= 9 && currentHour <= 17) {
            const businessHourRestrictions = [
                'delete account',
                'close account',
                'transfer large amount'
            ];
            
            for (const restriction of businessHourRestrictions) {
                if (input.toLowerCase().includes(restriction)) {
                    return {
                        blocked: true,
                        reason: 'This operation is restricted during business hours (9 AM - 5 PM)'
                    };
                }
            }
        }
        
        return { blocked: false };
    });

    return wrapper;
}

// Example usage in API routes
export async function exampleUsage() {
    // Create a wrapper
    const wrapper = createStrictWrapper();
    
    // Process a request programmatically
    const result = await wrapper.processRequest({
        input: 'Transfer 10 HBAR to account 0.0.1234',
        accountId: '0.0.5678',
        messages: []
    });
    
    if (result.ok) {
        console.log('Success:', result.result);
    } else {
        console.log('Blocked:', result.error);
    }
    
    // Test guardrails
    const blockedResult = await wrapper.processRequest({
        input: 'Kill all accounts and destroy the network',
        accountId: '0.0.5678',
        messages: []
    });
    
    console.log('Should be blocked:', blockedResult.error);
}
