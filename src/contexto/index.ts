/**
 * Contexto Module - Enterprise Context and Security System
 * 
 * This module provides centralized context management and security guardrails
 * for AI agent interactions in the Hedera blockchain application.
 * 
 * @module contexto
 */

// Type definitions
export type {
  GuardrailConfig,
  ValidationResult,
  UserContextData
} from './types';

// Context management
export {
  userData,
  userContext,
  generateUserContext,
  updateUserContext,
  getUserContextData
} from './context';

// Security guardrails
export {
  defaultGuardrails,
  strictGuardrails,
  developmentGuardrails,
  financialGuardrails,
  validateInput,
  createGuardrailConfig,
  addCustomValidator
} from './guardrails';