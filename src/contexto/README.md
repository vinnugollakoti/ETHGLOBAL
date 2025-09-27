# Contexto Module - Enterprise Context and Security System

This module provides centralized context management and security guardrails for AI agent interactions in the Hedera blockchain application.

## Architecture

```
src/contexto/
├── index.ts          # Clean export-only entry point
├── types.ts          # Type definitions and interfaces
├── context.ts        # User context management
├── guardrails.ts     # Security validation system
└── README.md         # This documentation
```

## Core Components

### 1. Types (`types.ts`)
Centralized type definitions for the entire contexto system:

```typescript
export interface GuardrailConfig {
  blockedWords: string[];
  blockedPhrases: string[];
  customValidators?: ((input: string) => ValidationResult)[];
}

export interface ValidationResult {
  isValid: boolean;
  reason?: string;
}

export interface UserContextData {
  name?: string;
  accountType?: string;
  // ... extensible user data
}
```

### 2. Context Management (`context.ts`)
Handles user-specific context data and generation:

```typescript
// Static user data
export const userData: UserContextData = {
  name: 'jashwanth',
  accountType: 'premium',
  // ...
};

// Dynamic context generation
export function generateUserContext(data?: UserContextData): string;

// Runtime updates
export function updateUserContext(updates: Partial<UserContextData>): void;
```

### 3. Security Guardrails (`guardrails.ts`)
Comprehensive input validation and security system:

```typescript
// Pre-configured guardrail sets
export const defaultGuardrails: GuardrailConfig;
export const strictGuardrails: GuardrailConfig;
export const developmentGuardrails: GuardrailConfig;
export const financialGuardrails: GuardrailConfig;

// Validation function
export function validateInput(input: string, config?: GuardrailConfig): ValidationResult;
```

## Usage Examples

### Basic Import
```typescript
import { 
  validateInput, 
  defaultGuardrails, 
  userContext 
} from '@/contexto';
```

### Context Management
```typescript
import { 
  generateUserContext, 
  updateUserContext, 
  getUserContextData 
} from '@/contexto';

// Update user context
updateUserContext({ 
  name: 'John Doe', 
  accountType: 'enterprise' 
});

// Generate context string
const contextString = generateUserContext();
```

### Guardrail Configurations
```typescript
import { 
  validateInput,
  strictGuardrails,
  financialGuardrails,
  createGuardrailConfig 
} from '@/contexto';

// Use pre-configured guardrails
const result = validateInput(userInput, strictGuardrails);

// Create custom configuration
const customGuardrails = createGuardrailConfig(financialGuardrails, {
  blockedWords: [...financialGuardrails.blockedWords, 'custom-word']
});
```

## Guardrail Configurations

### Default Guardrails
- **Purpose**: Standard security for general use
- **Blocks**: Basic harmful words and phrases
- **Use Case**: Production applications with balanced security

### Strict Guardrails
- **Purpose**: High-security environments
- **Blocks**: Extended list of security-related terms
- **Features**: Custom validators for suspicious patterns
- **Use Case**: Financial applications, sensitive operations

### Development Guardrails
- **Purpose**: Testing and development environments
- **Blocks**: Only critical production threats
- **Use Case**: Local development, testing environments

### Financial Guardrails
- **Purpose**: Financial and trading applications
- **Blocks**: Financial fraud patterns, large transfers without confirmation
- **Features**: Business hours restrictions, amount-based validation
- **Use Case**: DeFi applications, trading platforms

## Custom Validators

Create custom validation logic:

```typescript
import { addCustomValidator, createGuardrailConfig } from '@/contexto';

const customConfig = createGuardrailConfig(defaultGuardrails, {
  customValidators: [
    (input: string) => {
      // Custom validation logic
      if (input.includes('suspicious-pattern')) {
        return {
          blocked: true,
          reason: 'Custom validation failed'
        };
      }
      return { blocked: false };
    }
  ]
});
```

## Environment-Specific Configurations

### Production
```typescript
import { strictGuardrails } from '@/contexto';
// Use strict guardrails for production
```

### Staging
```typescript
import { defaultGuardrails } from '@/contexto';
// Use default guardrails for staging
```

### Development
```typescript
import { developmentGuardrails } from '@/contexto';
// Use relaxed guardrails for development
```

## Integration with Agent Wrapper

The contexto module integrates seamlessly with the agent wrapper system:

```typescript
import { createAgentWrapper } from '@/lib/agent-wrapper';
import { strictGuardrails } from '@/contexto';

const wrapper = createAgentWrapper({
  guardrails: strictGuardrails,
  includeContext: true
});
```

## Best Practices

1. **Environment-Specific Configs**: Use appropriate guardrail configurations for each environment
2. **Context Updates**: Update user context dynamically based on user actions/preferences
3. **Custom Validators**: Add business-specific validation logic through custom validators
4. **Error Handling**: Always handle validation results gracefully
5. **Performance**: Guardrails run first to minimize processing overhead

## Migration from Legacy

The module maintains backward compatibility:

```typescript
// Legacy import (still works)
import { userContext, validateInput, defaultGuardrails } from '@/contexto';

// New structured approach (recommended)
import { 
  generateUserContext,
  validateInput, 
  strictGuardrails 
} from '@/contexto';
```

## Contributing

When adding new features:

1. Add types to `types.ts`
2. Implement logic in appropriate module (`context.ts` or `guardrails.ts`)
3. Export from `index.ts`
4. Update documentation
5. Add tests for new functionality
