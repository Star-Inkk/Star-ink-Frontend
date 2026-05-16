"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { api } from "@/lib/api";
import { purchaseBook } from "@/lib/stellar/contract";
import { useAuth } from "@/components/auth/AuthProvider";
import { IPFS_GATEWAY } from "@/constants";
import type { Book } from "@/types";

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { address, connected, connect, signTx } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    api.books.get(id).then(setBook).catch(console.error);
  }, [id]);

  async function handleBuy() {
    if (!connected || !address) { await connect(); return; }
    if (!book) return;
    setBuying(true);
    try {
      await purchaseBook(address, book.id, signTx);
      router.push(`/reader/${book.id}`);
    } catch (e) {
      console.error(e);
      alert("Purchase failed. Check console for details.");
    } finally {
      setBuying(false);
    }
  }

  if (!book) return <div className="p-12 text-gray-500">Loading…</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 flex flex-col md:flex-row gap-10">
      <div className="relative w-full md:w-64 aspect-[3/4] flex-shrink-0 rounded-xl overflow-hidden bg-gray-800">
        <Image
          src={`${IPFS_GATEWAY}/${book.coverCid}`}
          alt={book.title}
          fill
          className="object-cover"
        />
      </div>
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold text-white">{book.title}</h1>
        <p className="text-gray-400">by {book.author}</p>
        {book.illustrator && (
          <p className="text-gray-500 text-sm">Illustrated by {book.illustrator}</p>
        )}
        <p className="text-2xl font-bold text-brand-500">{book.price} USDC</p>
        <div className="text-sm text-gray-500">
          <span>Royalty splits — Author: {book.royaltySplits.author / 100}% · </span>
          <span>Illustrator: {book.royaltySplits.illustrator / 100}% · </span>
          <span>Platform: {book.royaltySplits.platform / 100}%</span>
        </div>
        <button
          onClick={handleBuy}
          disabled={buying}
          className="mt-4 px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold transition w-fit"
        >
          {buying ? "Processing…" : "Buy Now"}
        </button>
      </div>
    </div>
  );
}
