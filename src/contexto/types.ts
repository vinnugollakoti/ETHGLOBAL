/**
 * Type definitions for the contexto module
 */

export interface GuardrailConfig {
  blockedWords: string[];
  blockedPhrases: string[];
  customValidators?: ((input: string) => { blocked: boolean; reason?: string })[];
}

export interface ValidationResult {
  isValid: boolean;
  reason?: string;
}

export interface UserContextData {
  name?: string;
  accountType?: string;
  preferredLanguage?: string;
  timezone?: string;
  otherWallets?: string[];
  [key: string]: any;
}
