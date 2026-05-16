/**
 * HTTP client for the StarInk backend API (Star-ink-Backend repo).
 * Base URL is set via NEXT_PUBLIC_API_URL.
 */
import { API_URL } from "@/constants";
import type { Book, Listing } from "@/types";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API ${path} → ${res.status}: ${err}`);
  }
  return res.json() as Promise<T>;
}

// ─── Books ────────────────────────────────────────────────────────────────────
export const api = {
  books: {
    list: () => apiFetch<Book[]>("/books"),
    get: (id: string) => apiFetch<Book>(`/books/${id}`),
  },
  listings: {
    list: () => apiFetch<Listing[]>("/listings"),
  },
  drm: {
    /** Exchange a signed ownership proof for a short-lived decryption key */
    requestKey: (bookId: string, proof: string) =>
      apiFetch<{ key: string }>("/drm/key", {
        method: "POST",
        body: JSON.stringify({ bookId, proof }),
      }),
  },
  stripe: {
    createIntent: (bookId: string, buyerAddress: string) =>
      apiFetch<{ clientSecret: string }>("/payments/intent", {
        method: "POST",
        body: JSON.stringify({ bookId, buyerAddress }),
      }),
  },
};
