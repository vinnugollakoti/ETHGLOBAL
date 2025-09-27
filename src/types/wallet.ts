/**
 * Wallet types and interfaces for multi-wallet support
 */

export enum WalletType {
  WALLET_CONNECT = 'walletconnect',
  METAMASK = 'metamask'
}

export interface WalletAccount {
  id: string;
  address: string;
  type: WalletType;
  chainId?: string;
  name?: string;
}

export interface WalletConnection {
  type: WalletType;
  connected: boolean;
  account: WalletAccount | null;
  chainId?: string;
}

export interface WalletProvider {
  type: WalletType;
  name: string;
  icon?: string;
  connect(): Promise<WalletConnection>;
  disconnect(): Promise<void>;
  getConnection(): Promise<WalletConnection>;
  signAndExecute(params: { bytes: Uint8Array | ArrayBuffer; accountId: string }): Promise<any>;
  isAvailable(): boolean;
}

export interface WalletManagerState {
  providers: WalletProvider[];
  activeConnection: WalletConnection | null;
  isConnecting: boolean;
  error: string | null;
}

export interface SignTransactionParams {
  bytes: Uint8Array | ArrayBuffer;
  accountId: string;
}
