"use client";

import { useAuth } from "./AuthProvider";

export function ConnectWallet() {
  const { address, connected, connect, disconnect } = useAuth();

  if (connected && address) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-400 font-mono">
          {address.slice(0, 6)}…{address.slice(-4)}
        </span>
        <button
          onClick={disconnect}
          className="text-sm px-3 py-1.5 rounded-lg border border-gray-600 hover:border-red-500 text-gray-300 hover:text-red-400 transition"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connect}
      className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold transition"
    >
      Connect Wallet
    </button>
  );
}
