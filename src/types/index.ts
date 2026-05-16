// ─── Book ────────────────────────────────────────────────────────────────────
export interface Book {
  id: string;
  title: string;
  author: string;
  illustrator?: string;
  coverCid: string;       // IPFS/Arweave CID for cover image
  contentCid: string;     // IPFS/Arweave CID for encrypted ePub/PDF
  price: string;          // USDC amount as string (e.g. "9.99")
  royaltySplits: RoyaltySplits;
  owner: string;          // current Stellar address
  metadataUri: string;
  createdAt: number;      // ledger timestamp
}

export interface RoyaltySplits {
  author: number;         // basis points, e.g. 7500 = 75%
  illustrator: number;
  platform: number;
}

// ─── Listing (secondary market) ──────────────────────────────────────────────
export interface Listing {
  listingId: string;
  bookId: string;
  seller: string;
  price: string;
}

// ─── Auth / Wallet ────────────────────────────────────────────────────────────
export interface WalletState {
  address: string | null;
  connected: boolean;
  network: "testnet" | "mainnet";
}

// ─── Upload form ──────────────────────────────────────────────────────────────
export interface UploadFormData {
  title: string;
  illustratorAddress: string;
  authorSplit: number;
  illustratorSplit: number;
  price: string;
  coverFile: File | null;
  bookFile: File | null;
}
