export const NETWORK = (process.env.NEXT_PUBLIC_NETWORK ?? "testnet") as
  | "testnet"
  | "mainnet";

export const HORIZON_URL =
  process.env.NEXT_PUBLIC_HORIZON_URL ??
  "https://horizon-testnet.stellar.org";

export const SOROBAN_RPC =
  process.env.NEXT_PUBLIC_SOROBAN_RPC ??
  "https://soroban-testnet.stellar.org";

export const CONTRACT_ID = process.env.NEXT_PUBLIC_CONTRACT_ID ?? "";
export const USDC_TOKEN = process.env.NEXT_PUBLIC_USDC_TOKEN ?? "";
export const IPFS_GATEWAY =
  process.env.NEXT_PUBLIC_IPFS_GATEWAY ?? "https://gateway.pinata.cloud/ipfs";
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const PLATFORM_FEE_BPS = 1000; // 10%
