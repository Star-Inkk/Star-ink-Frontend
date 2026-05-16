"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import {
  isConnected,
  getPublicKey,
  signTransaction,
} from "@stellar/freighter-api";
import type { WalletState } from "@/types";
import { NETWORK } from "@/constants";

interface AuthContextValue extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => void;
  signTx: (xdr: string) => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WalletState>({
    address: null,
    connected: false,
    network: NETWORK,
  });

  // Auto-reconnect if Freighter was previously connected
  useEffect(() => {
    isConnected().then((connected) => {
      if (connected) {
        getPublicKey().then((address) =>
          setState((s) => ({ ...s, address, connected: true }))
        );
      }
    });
  }, []);

  const connect = useCallback(async () => {
    const connected = await isConnected();
    if (!connected) {
      alert("Please install the Freighter wallet extension.");
      return;
    }
    const address = await getPublicKey();
    setState((s) => ({ ...s, address, connected: true }));
  }, []);

  const disconnect = useCallback(() => {
    setState((s) => ({ ...s, address: null, connected: false }));
  }, []);

  const signTx = useCallback(
    async (xdr: string) => {
      const result = await signTransaction(xdr, { network: NETWORK });
      return result;
    },
    []
  );

  return (
    <AuthContext.Provider value={{ ...state, connect, disconnect, signTx }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
