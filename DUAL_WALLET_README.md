# Dual Wallet Integration - MetaMask + WalletConnect

This implementation requires users to connect to **BOTH** MetaMask and WalletConnect in human mode. Both wallets will sign transactions for enhanced security.

## Features

- **Mandatory Dual Connection**: Users must connect both MetaMask and WalletConnect
- **Dual Signing**: Both wallets sign the same transaction
- **Status Indicators**: Clear visual feedback for connection status
- **Error Handling**: Comprehensive error messages for connection issues

## Components

### 1. DualWalletLogin Component
Located: `src/components/DualWalletLogin.tsx`

**Features:**
- Shows connection status for both wallets
- Connect/disconnect buttons for each wallet
- Visual indicators (badges) showing account information
- Install MetaMask prompt if not available
- Error handling and loading states

**Status Indicators:**
- ✅ "Both Connected ✓" - Both wallets are connected
- 🔄 "1/2 Connected" - Only one wallet is connected
- ❌ "0/2 Connected" - No wallets connected

### 2. MetaMask Integration
Located: `src/lib/metamask.ts`

**Functions:**
- `isMetaMaskAvailable()` - Check if MetaMask is installed
- `connectMetaMask()` - Connect to MetaMask wallet
- `getCurrentMetaMaskAccount()` - Get current connected account
- `signWithMetaMask()` - Sign transactions with MetaMask

### 3. Dual Wallet Signer
Located: `src/lib/dual-wallet-signer.ts`

**Functions:**
- `signWithBothWallets()` - Sign transaction with both wallets simultaneously
- `areBothWalletsReady()` - Check if both wallets are connected and ready

## Usage

### In Human Mode
When `NEXT_PUBLIC_AGENT_MODE=human`, the application will:

1. Show the dual wallet login component in the header
2. Require connection to both MetaMask and WalletConnect
3. Block transaction signing until both wallets are connected
4. Sign transactions with both wallets simultaneously

### User Flow

1. **Initial State**: User sees "0/2 Connected" status
2. **Connect WalletConnect**: User clicks "Connect WalletConnect" button
3. **Connect MetaMask**: User clicks "Connect MetaMask" button  
4. **Both Connected**: Status shows "Both Connected ✓"
5. **Transaction Signing**: When a transaction needs signing, both wallets will be used

## Transaction Signing Process

```typescript
// When user needs to sign a transaction:
const dualResult = await signWithBothWallets({ 
  bytes: transactionBytes, 
  accountId: hederaAccountId 
});

// Result contains signatures from both wallets:
{
  walletConnectResult: { /* WC signature result */ },
  metaMaskResult: { /* MM signature result */ },
  success: true
}
```

## Error Handling

The system handles various error scenarios:

- **MetaMask not installed**: Shows install prompt
- **Only one wallet connected**: Prevents transaction signing
- **Connection failures**: Shows specific error messages
- **Signing failures**: Attempts both wallets, succeeds if at least one works

## Visual Layout

```
Header: [Hedera Agent Chat] [Mode: human] [Network: testnet] [Dual Wallet Component]

Dual Wallet Component:
[Both Connected ✓] [WC: 0.0.1234] [Disconnect WC] [MM: 0x1234...5678] [Disconnect MM]
```

## Configuration

No additional configuration needed. The system automatically:
- Detects if MetaMask is available
- Uses existing WalletConnect configuration
- Switches between single and dual wallet modes based on availability

## Benefits

1. **Enhanced Security**: Two-factor wallet authentication
2. **Redundancy**: If one wallet fails, the other can still sign
3. **User Choice**: Users can use their preferred wallet interfaces
4. **Hedera + Ethereum**: Combines native Hedera (WC) with Ethereum ecosystem (MM)

## Testing

### Prerequisites
- MetaMask browser extension installed
- WalletConnect compatible wallet (HashPack, Blade, etc.)
- Set `NEXT_PUBLIC_AGENT_MODE=human` in your environment

### Test Steps
1. Start the application
2. Navigate to the main page
3. Verify dual wallet component appears in header
4. Connect both wallets
5. Try a transaction to test dual signing

### Expected Behavior
- Both wallets must be connected before transactions can be signed
- Transaction signing uses both wallets simultaneously
- Results show signatures from both wallets
- Clear error messages if either wallet fails

## Troubleshooting

**MetaMask not detected:**
- Ensure MetaMask extension is installed and enabled
- Refresh the page
- Check browser console for errors

**WalletConnect issues:**
- Verify `NEXT_PUBLIC_WC_PROJECT_ID` is set
- Check if wallet app supports the network (testnet/mainnet)
- Try disconnecting and reconnecting

**Dual signing fails:**
- Ensure both wallets are connected
- Check network settings in both wallets
- Verify account permissions in both wallets
