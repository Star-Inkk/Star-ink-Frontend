"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { mintBook } from "@/lib/stellar/contract";
import type { UploadFormData } from "@/types";

const EMPTY: UploadFormData = {
  title: "",
  illustratorAddress: "",
  authorSplit: 75,
  illustratorSplit: 15,
  price: "",
  coverFile: null,
  bookFile: null,
};

export default function DashboardPage() {
  const { address, connected, connect, signTx } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState<UploadFormData>(EMPTY);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function set<K extends keyof UploadFormData>(k: K, v: UploadFormData[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!connected || !address) { await connect(); return; }
    if (!form.coverFile || !form.bookFile) {
      setError("Please attach both a cover image and a book file.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      // Upload files to IPFS via our API route
      const fd = new FormData();
      fd.append("cover", form.coverFile);
      fd.append("book", form.bookFile);
      fd.append("title", form.title);
      fd.append("price", form.price);

      const { coverCid, contentCid, metadataUri } = await fetch(
        "/api/upload",
        { method: "POST", body: fd }
      ).then((r) => r.json());

      const platformSplit = 10000 - form.authorSplit * 100 - form.illustratorSplit * 100;
      await mintBook(
        address,
        form.illustratorAddress || address,
        {
          author: form.authorSplit * 100,
          illustrator: form.illustratorSplit * 100,
          platform: platformSplit,
        },
        metadataUri,
        signTx
      );
      router.push("/marketplace");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-8">Publish a Book</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="Book Title">
          <input
            required
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            className="input"
            placeholder="My Amazing Children's Book"
          />
        </Field>

        <Field label="Illustrator Stellar Address (optional)">
          <input
            value={form.illustratorAddress}
            onChange={(e) => set("illustratorAddress", e.target.value)}
            className="input"
            placeholder="G…"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label={`Author Split: ${form.authorSplit}%`}>
            <input
              type="range" min={50} max={90} step={5}
              value={form.authorSplit}
              onChange={(e) => set("authorSplit", Number(e.target.value))}
            />
          </Field>
          <Field label={`Illustrator Split: ${form.illustratorSplit}%`}>
            <input
              type="range" min={0} max={40} step={5}
              value={form.illustratorSplit}
              onChange={(e) => set("illustratorSplit", Number(e.target.value))}
            />
          </Field>
        </div>

        <Field label="Price (USDC)">
          <input
            required type="number" min="0.01" step="0.01"
            value={form.price}
            onChange={(e) => set("price", e.target.value)}
            className="input"
            placeholder="9.99"
          />
        </Field>

        <Field label="Cover Image">
          <input
            required type="file" accept="image/*"
            onChange={(e) => set("coverFile", e.target.files?.[0] ?? null)}
            className="text-gray-300"
          />
        </Field>

        <Field label="Book File (ePub or PDF)">
          <input
            required type="file" accept=".epub,.pdf"
            onChange={(e) => set("bookFile", e.target.files?.[0] ?? null)}
            className="text-gray-300"
          />
        </Field>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={uploading}
          className="px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold transition"
        >
          {uploading ? "Uploading & Minting…" : "Publish Book"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm text-gray-400">{label}</span>
      {children}
    </label>
  );
}
