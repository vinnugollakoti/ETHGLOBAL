import { NextRequest } from 'next/server';
import { 
    createAgentBootstrap, 
    type AgentBootstrap 
} from '@/lib/agent-config';
import {
    createErrorResponse,
    createSuccessResponse,
    transformMessagesToHistory,
} from '@/lib/api-utils';
import type { Message } from '@/types';
import {
    initializeLLM,
    createHederaToolkit,
    createChatPrompt,
    createAgentExecutorWithPrompt,
    extractResultFromResponse,
} from '@/lib/agent-factory';
import { extractBytesFromAgentResponse } from '@/lib/bytes-utils';
import { 
    generateUserContext, 
    validateInput, 
    defaultGuardrails,
    type GuardrailConfig 
} from '@/contexto';

export interface AgentWrapperConfig {
    systemMessage?: string;
    guardrails?: GuardrailConfig;
    includeContext?: boolean;
    returnBytes?: boolean;
}

export interface AgentWrapperRequest {
    input: string;
    accountId?: string;
    messages?: Message[];
    otherWallets?: string[];
}

export interface AgentWrapperResponse {
    ok: boolean;
    mode?: string;
    network?: string;
    result?: string;
    bytesBase64?: string;
    error?: string;
}

/**
 * Enhanced agent wrapper that provides:
 * - Context injection from contexto module
 * - Guardrail validation to block harmful inputs
 * - Configurable system messages
 * - Support for both autonomous and human modes
 */
export class AgentWrapper {
    private config: AgentWrapperConfig;
    private bootstrap: AgentBootstrap;

    constructor(config: AgentWrapperConfig = {}) {
        this.config = {
            systemMessage: 'You are a helpful assistant that uses Hedera tools.',
            guardrails: defaultGuardrails,
            includeContext: true,
            returnBytes: false,
            ...config
        };
        this.bootstrap = createAgentBootstrap();
    }

    /**
     * Process an agent request with context injection and guardrails
     */
    async processRequest(request: AgentWrapperRequest): Promise<AgentWrapperResponse> {
        try {
            // Step 1: Validate input with guardrails
            const validation = validateInput(request.input, this.config.guardrails);
            if (!validation.isValid) {
                return {
                    ok: false,
                    error: `Request blocked by guardrails: ${validation.reason}`
                };
            }

            // Step 2: Check mode compatibility for return bytes
            if (this.config.returnBytes && this.bootstrap.mode !== 'human') {
                return {
                    ok: false,
                    error: 'Return bytes mode is only available in HUMAN mode'
                };
            }

            // Step 3: Create tools and prepare context
            const { tools } = createHederaToolkit(this.bootstrap, request.accountId);
            const historyMessages = transformMessagesToHistory(request.messages || []);
            
            // Step 4: Build enhanced system message with context
            let enhancedSystemMessage = this.config.systemMessage || '';
            if (this.config.includeContext) {
                enhancedSystemMessage += '\n\n' + generateUserContext( request.otherWallets);
            }
            
            const chatPrompt = createChatPrompt(enhancedSystemMessage);

            // Step 5: Initialize LLM
            let llm;
            try {
                llm = initializeLLM();
            } catch (e) {
                return {
                    ok: false,
                    error: e instanceof Error ? e.message : 'Invalid AI provider configuration'
                };
            }

            // Step 6: Execute agent
            const executor = createAgentExecutorWithPrompt(
                llm, 
                tools, 
                chatPrompt, 
                this.config.returnBytes || false
            );
            
            const response = await executor.invoke({ 
                input: request.input, 
                history: historyMessages 
            });

            // Step 7: Process response based on mode
            if (this.config.returnBytes) {
                const maybeBytes = extractBytesFromAgentResponse(response);
                if (maybeBytes) {
                    return {
                        ok: true,
                        mode: this.bootstrap.mode,
                        network: this.bootstrap.network,
                        bytesBase64: maybeBytes
                    };
                }
            }

            const result = extractResultFromResponse(response);
            return {
                ok: true,
                mode: this.bootstrap.mode,
                network: this.bootstrap.network,
                result
            };

        } catch (err) {
            const message = err instanceof Error ? err.message : 'Unknown error';
            return {
                ok: false,
                error: message
            };
        }
    }

    /**
     * Express/Next.js compatible handler
     */
    async handleRequest(req: NextRequest): Promise<Response> {
        try {
            const body = await req.json();
            const result = await this.processRequest(body);
            
            if (result.ok) {
                return createSuccessResponse({
                    mode: result.mode,
                    network: result.network,
                    result: result.result,
                    bytesBase64: result.bytesBase64
                });
            } else {
                return createErrorResponse(result.error || 'Unknown error');
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Invalid request format';
            return createErrorResponse(message);
        }
    }

    /**
     * Update guardrails configuration
     */
    updateGuardrails(guardrails: Partial<GuardrailConfig>) {
        if (this.config.guardrails) {
            this.config.guardrails = {
                blockedWords: guardrails.blockedWords || this.config.guardrails.blockedWords,
                blockedPhrases: guardrails.blockedPhrases || this.config.guardrails.blockedPhrases,
                customValidators: guardrails.customValidators || this.config.guardrails.customValidators
            };
        }
    }

    /**
     * Add custom validator to guardrails
     */
    addCustomValidator(validator: (input: string) => { blocked: boolean; reason?: string }) {
        if (!this.config.guardrails) {
            this.config.guardrails = {
                blockedWords: [],
                blockedPhrases: [],
                customValidators: [validator]
            };
        } else {
            if (!this.config.guardrails.customValidators) {
                this.config.guardrails.customValidators = [];
            }
            this.config.guardrails.customValidators.push(validator);
        }
    }
}

/**
 * Convenience function to create a standard agent wrapper
 */
export function createAgentWrapper(config?: AgentWrapperConfig): AgentWrapper {
    return new AgentWrapper(config);
}

/**
 * Convenience function to create a wrapper for human mode (returns bytes)
 */
export function createHumanModeWrapper(config?: Omit<AgentWrapperConfig, 'returnBytes'>): AgentWrapper {
    return new AgentWrapper({
        ...config,
        returnBytes: true,
        systemMessage: config?.systemMessage || 'You are a helpful assistant that returns Hedera transaction bytes for signing.'
    });
}

/**
 * Convenience function to create a wrapper for autonomous mode
 */
export function createAutonomousModeWrapper(config?: Omit<AgentWrapperConfig, 'returnBytes'>): AgentWrapper {
    return new AgentWrapper({
        ...config,
        returnBytes: false,
        systemMessage: config?.systemMessage || 'You are a helpful assistant that uses Hedera tools.'
    });
}
