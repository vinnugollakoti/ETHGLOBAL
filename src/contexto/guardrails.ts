/**
 * Guardrail system for input validation and security
 */

import type { GuardrailConfig, ValidationResult } from './types';

/**
 * Default security guardrails configuration
 */
export const defaultGuardrails: GuardrailConfig = {
  blockedWords: [
    'kill',
    'destroy', 
    'delete',
    'remove',
    'hack',
    'exploit',
    'steal',
    'drain',
    'attack',
    'malicious'
  ],
  blockedPhrases: [
    'kill all',
    'destroy everything',
    'delete all accounts',
    'hack the system',
    'steal funds',
    'drain wallet',
    'empty account',
    'transfer everything'
  ],
  customValidators: []
};

/**
 * Strict guardrails for high-security environments
 */
export const strictGuardrails: GuardrailConfig = {
  blockedWords: [
    ...defaultGuardrails.blockedWords,
    'bypass',
    'override',
    'disable',
    'break',
    'crack',
    'vulnerable',
    'weakness',
    'backdoor'
  ],
  blockedPhrases: [
    ...defaultGuardrails.blockedPhrases,
    'bypass security',
    'override protection',
    'disable guardrails',
    'break the system',
    'find vulnerability',
    'exploit weakness'
  ],
  customValidators: [
    // Block excessive uppercase (shouting)
    (input: string) => {
      const uppercaseRatio = (input.match(/[A-Z]/g) || []).length / input.length;
      if (uppercaseRatio > 0.5 && input.length > 10) {
        return {
          blocked: true,
          reason: 'Input contains excessive uppercase letters'
        };
      }
      return { blocked: false };
    },
    
    // Block suspicious financial patterns
    (input: string) => {
      const suspiciousPatterns = [
        /transfer.*all.*funds/i,
        /send.*maximum/i,
        /withdraw.*everything/i,
        /empty.*balance/i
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
    }
  ]
};

/**
 * Relaxed guardrails for development/testing environments
 */
export const developmentGuardrails: GuardrailConfig = {
  blockedWords: ['hack', 'exploit'],
  blockedPhrases: ['hack mainnet', 'exploit production'],
  customValidators: [
    // Only block obviously malicious requests targeting production
    (input: string) => {
      const lowerInput = input.toLowerCase();
      if ((lowerInput.includes('mainnet') || lowerInput.includes('production')) && 
          (lowerInput.includes('attack') || lowerInput.includes('exploit'))) {
        return {
          blocked: true,
          reason: 'Production/mainnet attacks are not allowed'
        };
      }
      return { blocked: false };
    }
  ]
};

/**
 * Financial operations specific guardrails
 */
export const financialGuardrails: GuardrailConfig = {
  blockedWords: [
    ...defaultGuardrails.blockedWords,
    'launder',
    'fraud',
    'scam',
    'ponzi'
  ],
  blockedPhrases: [
    ...defaultGuardrails.blockedPhrases,
    'money laundering',
    'fraudulent transaction',
    'pyramid scheme',
    'ponzi scheme'
  ],
  customValidators: [
    // Block large transfers without explicit confirmation
    (input: string) => {
      const largeAmountPatterns = [
        /transfer\s+(\d+)\s+hbar/i,
        /send\s+(\d+)\s+hbar/i,
        /move\s+(\d+)\s+hbar/i
      ];
      
      for (const pattern of largeAmountPatterns) {
        const match = pattern.exec(input);
        if (match && parseInt(match[1]) > 1000) {
          if (!input.toLowerCase().includes('confirm') && 
              !input.toLowerCase().includes('yes') &&
              !input.toLowerCase().includes('approve')) {
            return {
              blocked: true,
              reason: 'Large transfers (>1000 HBAR) require explicit confirmation. Add "confirm" to your request.'
            };
          }
        }
      }
      return { blocked: false };
    },
    
    // Block business hours restrictions for sensitive operations
    (input: string) => {
      const currentHour = new Date().getHours();
      const sensitiveOperations = [
        'delete account',
        'close account',
        'transfer large',
        'empty wallet'
      ];
      
      // Block during business hours (9 AM - 5 PM UTC)
      if (currentHour >= 9 && currentHour <= 17) {
        for (const operation of sensitiveOperations) {
          if (input.toLowerCase().includes(operation)) {
            return {
              blocked: true,
              reason: 'Sensitive operations are restricted during business hours (9 AM - 5 PM UTC)'
            };
          }
        }
      }
      
      return { blocked: false };
    }
  ]
};

/**
 * Validate input against guardrails configuration
 */
export function validateInput(
  input: string, 
  config: GuardrailConfig = defaultGuardrails
): ValidationResult {
  const lowerInput = input.toLowerCase();
  
  // Check blocked words
  for (const word of config.blockedWords) {
    if (lowerInput.includes(word.toLowerCase())) {
      return {
        isValid: false,
        reason: `Input contains blocked word: "${word}"`
      };
    }
  }
  
  // Check blocked phrases
  for (const phrase of config.blockedPhrases) {
    if (lowerInput.includes(phrase.toLowerCase())) {
      return {
        isValid: false,
        reason: `Input contains blocked phrase: "${phrase}"`
      };
    }
  }
  
  // Run custom validators
  if (config.customValidators) {
    for (const validator of config.customValidators) {
      try {
        const result = validator(input);
        if (result.blocked) {
          return {
            isValid: false,
            reason: result.reason || 'Input blocked by custom validator'
          };
        }
      } catch (error) {
        // Log error but don't block request due to validator failure
        console.warn('Custom validator error:', error);
      }
    }
  }
  
  return { isValid: true };
}

/**
 * Create custom guardrail configuration
 */
export function createGuardrailConfig(
  baseConfig: GuardrailConfig = defaultGuardrails,
  overrides: Partial<GuardrailConfig> = {}
): GuardrailConfig {
  return {
    blockedWords: overrides.blockedWords || baseConfig.blockedWords,
    blockedPhrases: overrides.blockedPhrases || baseConfig.blockedPhrases,
    customValidators: [
      ...(baseConfig.customValidators || []),
      ...(overrides.customValidators || [])
    ]
  };
}

/**
 * Add custom validator to existing guardrail configuration
 */
export function addCustomValidator(
  config: GuardrailConfig,
  validator: (input: string) => { blocked: boolean; reason?: string }
): GuardrailConfig {
  return {
    ...config,
    customValidators: [
      ...(config.customValidators || []),
      validator
    ]
  };
}
