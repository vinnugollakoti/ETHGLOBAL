/**
 * Simple MetaMask integration for Hedera
 */

declare global {
  interface Window {
    ethereum?: any;
  }
}

export interface MetaMaskAccount {
  address: string;
  chainId: string;
}

/**
 * Check if MetaMask is installed
 */
export function isMetaMaskAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
}

/**
 * Connect to MetaMask
 */
export async function connectMetaMask(): Promise<MetaMaskAccount> {
  if (!isMetaMaskAvailable()) {
    throw new Error('MetaMask is not installed');
  }

  try {
    // Request account access
    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts',
    });

    if (!accounts || accounts.length === 0) {
      throw new Error('No accounts found');
    }

    // Get chain ID
    const chainId = await window.ethereum.request({
      method: 'eth_chainId',
    });

    return {
      address: accounts[0],
      chainId: chainId,
    };
  } catch (error) {
    throw new Error(`Failed to connect to MetaMask: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Get current MetaMask account if connected
 */
export async function getCurrentMetaMaskAccount(): Promise<MetaMaskAccount | null> {
  if (!isMetaMaskAvailable()) {
    return null;
  }

  try {
    const accounts = await window.ethereum.request({
      method: 'eth_accounts',
    });

    if (!accounts || accounts.length === 0) {
      return null;
    }

    const chainId = await window.ethereum.request({
      method: 'eth_chainId',
    });

    return {
      address: accounts[0],
      chainId: chainId,
    };
  } catch {
    return null;
  }
}

/**
 * Disconnect MetaMask (just clears local state, MetaMask doesn't have disconnect)
 */
export async function disconnectMetaMask(): Promise<void> {
  // MetaMask doesn't have a disconnect method
  // This is just for consistency with the interface
  return Promise.resolve();
}

/**
 * Convert Ethereum address to Hedera account ID format
 * This is a placeholder - you'll need to implement proper conversion
 */
export function ethereumAddressToHederaAccount(address: string): string {
  // This is a simplified conversion - you'll need proper logic here
  // For now, just return a placeholder Hedera account ID
  return '0.0.1234'; // Replace with actual conversion logic
}

/**
 * Sign transaction with MetaMask
 * Note: This is a simplified implementation
 */
export async function signWithMetaMask(params: { bytes: Uint8Array | ArrayBuffer; accountId: string }): Promise<any> {
  if (!isMetaMaskAvailable()) {
    throw new Error('MetaMask is not available');
  }

  try {
    // Convert bytes to hex string for MetaMask
    const bytesArray = params.bytes instanceof Uint8Array ? params.bytes : new Uint8Array(params.bytes);
    const hexString = '0x' + Array.from(bytesArray)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    // Get current account
    const accounts = await window.ethereum.request({
      method: 'eth_accounts',
    });

    if (!accounts || accounts.length === 0) {
      throw new Error('No MetaMask account connected');
    }

    // Sign the transaction
    const signature = await window.ethereum.request({
      method: 'personal_sign',
      params: [hexString, accounts[0]],
    });

    return {
      signature,
      accountId: params.accountId,
      transactionId: 'metamask-' + Date.now(), // Placeholder
    };
  } catch (error) {
    throw new Error(`Failed to sign with MetaMask: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
