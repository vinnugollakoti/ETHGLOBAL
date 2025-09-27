/**
 * Demo script to show dynamic context generation
 */

import { 
    generateUserContext, 
    updateUserContext, 
    getUserContextData 
} from '@/contexto';

export function demonstrateContextUpdates() {
    console.log('=== Dynamic Context Demo ===\n');
    
    // Show initial context
    console.log('1. Initial context:');
    console.log(generateUserContext());
    console.log('\n---\n');
    
    // Update user context
    console.log('2. Updating user context...');
    updateUserContext({
        name: 'Jashwanth Peddisetty',
        accountType: 'enterprise',
        preferredLanguage: 'English',
        timezone: 'UTC-5',
        region: 'North America'
    });
    
    // Show updated context
    console.log('3. Updated context:');
    console.log(generateUserContext());
    console.log('\n---\n');
    
    // Show raw data
    console.log('4. Raw user data:');
    console.log(JSON.stringify(getUserContextData(), null, 2));
    console.log('\n---\n');
    
    // Demonstrate custom context generation
    console.log('5. Custom context with different data:');
    const customContext = generateUserContext({
        name: 'Test User',
        accountType: 'developer',
        environment: 'testnet',
        features: ['advanced-trading', 'api-access']
    });
    console.log(customContext);
}

// Export for easy testing
export { generateUserContext, updateUserContext, getUserContextData };
