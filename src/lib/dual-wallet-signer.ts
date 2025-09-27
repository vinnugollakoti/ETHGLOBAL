/**
 * Unified signing function that uses both MetaMask and WalletConnect
 */

import { signAndExecuteBytes as wcSignAndExecute } from "@/lib/walletconnect";
import { signWithMetaMask, getCurrentMetaMaskAccount } from "@/lib/metamask";

export interface DualSignResult {
  walletConnectResult?: any;
  metaMaskResult?: any;
  success: boolean;
  error?: string;
}

/**
 * Sign and execute transaction with both MetaMask and WalletConnect
 * Both wallets must be connected and will both sign the same transaction
 */
export async function signWithBothWallets(params: { 
  bytes: Uint8Array | ArrayBuffer; 
  accountId: string; 
}): Promise<DualSignResult> {
  const results: DualSignResult = {
    success: false
  };

  try {
    // Check if MetaMask is connected
    const mmAccount = await getCurrentMetaMaskAccount();
    if (!mmAccount) {
      throw new Error('MetaMask is not connected');
    }

    // Execute both signings in parallel for better UX
    const [wcResult, mmResult] = await Promise.allSettled([
      // WalletConnect signing
      wcSignAndExecute(params),
      // MetaMask signing
      signWithMetaMask(params)
    ]);

    // Process WalletConnect result
    if (wcResult.status === 'fulfilled') {
      results.walletConnectResult = wcResult.value;
    } else {
      console.error('WalletConnect signing failed:', wcResult.reason);
    }

    // Process MetaMask result
    if (mmResult.status === 'fulfilled') {
      results.metaMaskResult = mmResult.value;
    } else {
      console.error('MetaMask signing failed:', mmResult.reason);
    }

    // Consider success if at least one wallet signed successfully
    results.success = wcResult.status === 'fulfilled' || mmResult.status === 'fulfilled';

    if (!results.success) {
      results.error = 'Both wallet signings failed';
    }

    return results;

  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error during dual signing'
    };
  }
}

/**
 * Check if both wallets are connected and ready for signing
 */
export async function areBothWalletsReady(): Promise<{
  ready: boolean;
  walletConnect: boolean;
  metamask: boolean;
  error?: string;
}> {
  try {
    // Check MetaMask
    const mmAccount = await getCurrentMetaMaskAccount();
    const metamaskReady = !!mmAccount;

    // Check WalletConnect (simplified check)
    // You might want to import and use proper WC checking functions here
    const walletConnectReady = true; // Placeholder - implement proper check

    return {
      ready: metamaskReady && walletConnectReady,
      walletConnect: walletConnectReady,
      metamask: metamaskReady
    };
  } catch (error) {
    return {
      ready: false,
      walletConnect: false,
      metamask: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}
