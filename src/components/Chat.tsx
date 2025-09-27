"use client";

import { useCallback, useRef, useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { MessageList } from "@/components/MessageList";
import { MessageInput } from "@/components/MessageInput";
import { TransactionStatus } from "@/components/TransactionStatus";
import { signAndExecuteBytes, getPairedAccountId, connectWallet, ensureWalletConnector } from "@/lib/walletconnect";
import { signWithBothWallets, areBothWalletsReady } from "@/lib/dual-wallet-signer";
import { useMessageSubmit } from "@/hooks/useMessageSubmit";
import { useAutoSign } from "@/hooks/useAutoSign";
import { Message, AgentMode } from "@/types";

export default function Chat() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pendingBytes, setPendingBytes] = useState<string | null>(null);
    const [openReview, setOpenReview] = useState(false);
    const inputRef = useRef<HTMLTextAreaElement | null>(null);

    const mode = process.env.NEXT_PUBLIC_AGENT_MODE as AgentMode | undefined;
    const [accountId, setAccountId] = useState<string>('');
    const [txStatus, setTxStatus] = useState<string | null>(null);
    const [isSigning, setIsSigning] = useState(false);

    const { submitMessage } = useMessageSubmit({
        mode,
        onMessagesChange: setMessages,
        onPendingBytesChange: setPendingBytes,
        onTxStatusReset: () => setTxStatus(null),
    });

    const focusComposer = useCallback(() => {
        if (typeof window === "undefined") return;
        const doFocus = () => {
            const el = inputRef.current ?? (document.getElementById("agent-composer") as HTMLTextAreaElement | null);
            if (el) {
                el.focus();
                try {
                    const len = el.value.length;
                    el.setSelectionRange(len, len);
                } catch { }
            }
        };
        requestAnimationFrame(() => requestAnimationFrame(doFocus));
    }, []);

    const handleSubmit = useCallback(async () => {
        if (!input.trim()) return;

        setError(null);
        setLoading(true);
        setOpenReview(false);

        try {
            await submitMessage(input, messages);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setLoading(false);
            setInput("");
            focusComposer();
        }
    }, [input, messages, submitMessage, focusComposer]);

    const handleSign = useCallback(async () => {
        if (!pendingBytes) return;
        try {
            setTxStatus('pending');
            setIsSigning(true);
            
            // Check if both wallets are ready
            const walletsStatus = await areBothWalletsReady();
            if (!walletsStatus.ready) {
                throw new Error(`Both wallets must be connected. Status: WC=${walletsStatus.walletConnect}, MM=${walletsStatus.metamask}`);
            }
            
            // ensure connector initialised for WalletConnect
            await ensureWalletConnector('warn');
            
            // ensure we have an account id; if not, attempt to pair then derive
            let acct = accountId;
            if (!acct) {
                try {
                    acct = await getPairedAccountId();
                    setAccountId(acct);
                } catch {
                    const session = await connectWallet();
                    const derived = session?.namespaces?.hedera?.accounts?.[0]?.split(':').pop() ?? '';
                    if (!derived) throw new Error('No wallet account available after connecting');
                    acct = derived;
                    setAccountId(acct);
                }
            }
            
            const bytes = typeof window === 'undefined' 
                ? Buffer.from(pendingBytes, 'base64') 
                : Uint8Array.from(atob(pendingBytes), c => c.charCodeAt(0));
            
            // Sign with both wallets
            const dualResult = await signWithBothWallets({ bytes, accountId: acct });
            
            if (!dualResult.success) {
                throw new Error(dualResult.error || 'Dual wallet signing failed');
            }
            
            setTxStatus('confirmed');
            
            // Show results from both wallets
            const resultMessage = {
                walletConnect: dualResult.walletConnectResult,
                metamask: dualResult.metaMaskResult,
                timestamp: new Date().toISOString()
            };
            
            setMessages(m => [...m, { 
                role: 'assistant', 
                content: `Transaction signed with both wallets:\n${JSON.stringify(resultMessage, null, 2)}` 
            }]);
            
            setPendingBytes(null);
            setOpenReview(false);
        } catch (e) {
            setTxStatus(null);
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setIsSigning(false);
        }
    }, [pendingBytes, accountId]);

    useAutoSign({
        mode,
        pendingBytes,
        isSigning,
        accountId,
        signAndExecute: handleSign,
        onAccountIdChange: setAccountId,
        onOpenReview: setOpenReview,
    });

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="text-base">Agent Chat</CardTitle>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[60vh] pr-4">
                    <MessageList messages={messages} />
                </ScrollArea>

                {error && (
                    <Alert variant="destructive" className="mt-3">
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
            </CardContent>
            <CardFooter>
                <MessageInput
                    ref={inputRef}
                    value={input}
                    onChange={setInput}
                    onSubmit={handleSubmit}
                    disabled={loading}
                />
            </CardFooter>

            <TransactionStatus
                open={openReview}
                onOpenChange={setOpenReview}
                txStatus={txStatus}
                onSign={handleSign}
            />
        </Card>
    );
}


