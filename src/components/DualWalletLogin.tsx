"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  ensureWalletConnector, 
  connectWallet, 
  disconnectAllSessions, 
  getPairedAccountId 
} from "@/lib/walletconnect";
import {
  isMetaMaskAvailable,
  connectMetaMask,
  getCurrentMetaMaskAccount,
  ethereumAddressToHederaAccount,
  type MetaMaskAccount
} from "@/lib/metamask";

interface DualWalletState {
  walletConnect: {
    connected: boolean;
    accountId: string | null;
    loading: boolean;
  };
  metamask: {
    connected: boolean;
    account: MetaMaskAccount | null;
    loading: boolean;
  };
  error: string | null;
}

export default function DualWalletLogin() {
  const [state, setState] = useState<DualWalletState>({
    walletConnect: { connected: false, accountId: null, loading: false },
    metamask: { connected: false, account: null, loading: false },
    error: null
  });

  // Check connection status on mount
  useEffect(() => {
    checkConnections();
  }, []);

  const checkConnections = async () => {
    try {
      // Check WalletConnect
      const connector = await ensureWalletConnector("warn");
      const wcConnected = Boolean((connector as any).signers?.length);
      let wcAccountId = null;
      if (wcConnected) {
        try {
          wcAccountId = await getPairedAccountId();
        } catch {
          // ignore
        }
      }

      // Check MetaMask
      const mmAccount = await getCurrentMetaMaskAccount();

      setState(prev => ({
        ...prev,
        walletConnect: { ...prev.walletConnect, connected: wcConnected, accountId: wcAccountId },
        metamask: { ...prev.metamask, connected: !!mmAccount, account: mmAccount }
      }));
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to check connections' 
      }));
    }
  };

  const connectWalletConnect = useCallback(async () => {
    setState(prev => ({ 
      ...prev, 
      walletConnect: { ...prev.walletConnect, loading: true },
      error: null 
    }));

    try {
      await connectWallet();
      const accountId = await getPairedAccountId();
      
      setState(prev => ({
        ...prev,
        walletConnect: { connected: true, accountId, loading: false }
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        walletConnect: { ...prev.walletConnect, loading: false },
        error: `WalletConnect failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      }));
    }
  }, []);

  const connectMetaMaskWallet = useCallback(async () => {
    if (!isMetaMaskAvailable()) {
      setState(prev => ({ 
        ...prev, 
        error: 'MetaMask is not installed. Please install MetaMask extension.' 
      }));
      return;
    }

    setState(prev => ({ 
      ...prev, 
      metamask: { ...prev.metamask, loading: true },
      error: null 
    }));

    try {
      const account = await connectMetaMask();
      
      setState(prev => ({
        ...prev,
        metamask: { connected: true, account, loading: false }
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        metamask: { ...prev.metamask, loading: false },
        error: `MetaMask failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      }));
    }
  }, []);

  const disconnectWalletConnect = useCallback(async () => {
    setState(prev => ({ 
      ...prev, 
      walletConnect: { ...prev.walletConnect, loading: true } 
    }));

    try {
      await disconnectAllSessions();
      setState(prev => ({
        ...prev,
        walletConnect: { connected: false, accountId: null, loading: false }
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        walletConnect: { ...prev.walletConnect, loading: false },
        error: `Disconnect failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      }));
    }
  }, []);

  const disconnectMetaMask = useCallback(() => {
    setState(prev => ({
      ...prev,
      metamask: { connected: false, account: null, loading: false }
    }));
  }, []);

  const bothConnected = state.walletConnect.connected && state.metamask.connected;
  const anyLoading = state.walletConnect.loading || state.metamask.loading;

  return (
    <div className="flex items-center gap-4">
      {/* Status indicator */}
      <div className="flex items-center gap-2">
        {bothConnected ? (
          <Badge variant="default" className="text-xs bg-green-600">
            Both Connected ✓
          </Badge>
        ) : (
          <Badge variant="secondary" className="text-xs">
            {state.walletConnect.connected ? '1' : '0'}/2 Connected
          </Badge>
        )}
      </div>

      {/* WalletConnect */}
      <div className="flex items-center gap-2">
        {state.walletConnect.connected ? (
          <>
            <Badge variant="outline" className="text-xs">
              WC: {state.walletConnect.accountId || '—'}
            </Badge>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={disconnectWalletConnect}
              disabled={anyLoading}
            >
              Disconnect WC
            </Button>
          </>
        ) : (
          <Button 
            size="sm" 
            onClick={connectWalletConnect}
            disabled={anyLoading}
            variant={state.metamask.connected ? "default" : "secondary"}
          >
            {state.walletConnect.loading ? 'Connecting...' : 'Connect WalletConnect'}
          </Button>
        )}
      </div>

      {/* MetaMask */}
      <div className="flex items-center gap-2">
        {state.metamask.connected ? (
          <>
            <Badge variant="outline" className="text-xs">
              MM: {state.metamask.account?.address.slice(0, 6)}...{state.metamask.account?.address.slice(-4)}
            </Badge>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={disconnectMetaMask}
              disabled={anyLoading}
            >
              Disconnect MM
            </Button>
          </>
        ) : (
          <Button 
            size="sm" 
            onClick={connectMetaMaskWallet}
            disabled={anyLoading || !isMetaMaskAvailable()}
            variant={state.walletConnect.connected ? "default" : "secondary"}
          >
            {state.metamask.loading ? 'Connecting...' : 'Connect MetaMask'}
          </Button>
        )}
      </div>

      {/* Error display */}
      {state.error && (
        <div className="text-xs text-red-600 max-w-xs truncate">
          {state.error}
        </div>
      )}

      {/* Install MetaMask prompt */}
      {!isMetaMaskAvailable() && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => window.open('https://metamask.io/', '_blank')}
          className="text-xs"
        >
          Install MetaMask
        </Button>
      )}
    </div>
  );
}
