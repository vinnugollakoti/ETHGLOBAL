/**
 * User context configuration and data
 */

import type { UserContextData } from './types';

/**
 * User-specific context data
 * This can be dynamically loaded from database, user preferences, etc.
 */
export const userData: UserContextData = {
  name: 'jashwanth',
  accountType: 'premium',
  preferredLanguage: 'English',
  timezone: 'UTC',
};

/**
 * Generate user context string for AI prompts
 */
export function generateUserContext( otherWallets?: string[]): string {
  const data = userData
  const contextParts: string[] = [];
  
  if (data.name) {
    contextParts.push(`User's name is ${data.name}`);
  }
  
  if (data.accountType) {
    contextParts.push(`Account type: ${data.accountType}`);
  }
  
  if (data.preferredLanguage) {
    contextParts.push(`Preferred language: ${data.preferredLanguage}`);
  }
  
  if (data.timezone) {
    contextParts.push(`Timezone: ${data.timezone}`);
  }
  
  // Add otherWallets information if provided
  if (otherWallets && otherWallets.length > 0) {
    contextParts.push(`Connected wallets: ${otherWallets.join(', ')}`);
  }
  
  // Add any additional context fields
  Object.entries(data).forEach(([key, value]) => {
    if (!['name', 'accountType', 'preferredLanguage', 'timezone', 'otherWallets'].includes(key) && value) {
      contextParts.push(`${key}: ${value}`);
    }
  });
  
  return contextParts.join('\n');
}

/**
 * Legacy export for backward compatibility
 * @deprecated Use generateUserContext() instead
 */
export const userContext = generateUserContext();

/**
 * Update user context data
 */
export function updateUserContext(updates: Partial<UserContextData>): void {
  Object.assign(userData, updates);
}

/**
 * Get current user context data
 */
export function getUserContextData(): UserContextData {
  return { ...userData };
}
