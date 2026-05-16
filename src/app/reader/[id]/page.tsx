"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { proveOwnership } from "@/lib/stellar/contract";
import { api } from "@/lib/api";
import { IPFS_GATEWAY } from "@/constants";

type ReaderState = "idle" | "proving" | "loading" | "ready" | "error";

export default function ReaderPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { address, connected, connect, signTx } = useAuth();
  const [state, setState] = useState<ReaderState>("idle");
  const [contentUrl, setContentUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!connected) {
      connect().catch(console.error);
    }
  }, [connected, connect]);

  async function handleProveOwnership() {
    if (!address) return;
    setState("proving");
    try {
      // Sign a deterministic message to prove ownership
      const message = `starink:read:${id}:${address}`;
      const signature = await signTx(btoa(message)); // simplified; real impl signs the XDR

      // Submit proof to contract
      await proveOwnership(address, id, signature, signTx);

      // Exchange proof for decryption key from backend
      setState("loading");
      const { key } = await api.drm.requestKey(id, signature);

      // Fetch encrypted content and decrypt (key used client-side)
      const book = await api.books.get(id);
      setContentUrl(`${IPFS_GATEWAY}/${book.contentCid}?key=${key}`);
      setState("ready");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Access denied");
      setState("error");
    }
  }

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-gray-400">Connect your wallet to read this book.</p>
        <button onClick={connect} className="px-5 py-2.5 rounded-xl bg-brand-500 text-white font-semibold">
          Connect Wallet
        </button>
      </div>
    );
  }

  if (state === "idle") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-gray-300 text-lg">Prove you own this book to start reading.</p>
        <button
          onClick={handleProveOwnership}
          className="px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold transition"
        >
          Verify Ownership &amp; Read
        </button>
      </div>
    );
  }

  if (state === "proving" || state === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-gray-400 animate-pulse">
          {state === "proving" ? "Verifying ownership on-chain…" : "Decrypting content…"}
        </p>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-red-400">{errorMsg}</p>
        <button onClick={() => router.back()} className="text-gray-400 underline text-sm">
          Go back
        </button>
      </div>
    );
  }

  // state === "ready"
  return (
    <div className="w-full h-screen bg-gray-950">
      <iframe
        src={contentUrl!}
        className="w-full h-full border-0"
        title="Book Reader"
        sandbox="allow-scripts allow-same-origin"
      />
    </div>
  );
}
