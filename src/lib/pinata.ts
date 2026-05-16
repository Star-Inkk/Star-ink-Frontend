/**
 * Server-side only — called from Next.js API routes.
 * Uploads files to IPFS via Pinata and returns the CID.
 */

const PINATA_BASE = "https://api.pinata.cloud";

function headers() {
  return {
    pinata_api_key: process.env.PINATA_API_KEY!,
    pinata_secret_api_key: process.env.PINATA_SECRET!,
  };
}

export async function uploadFile(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${PINATA_BASE}/pinning/pinFileToIPFS`, {
    method: "POST",
    headers: headers() as HeadersInit,
    body: form,
  });

  if (!res.ok) throw new Error(`Pinata upload failed: ${res.statusText}`);
  const data = await res.json();
  return data.IpfsHash as string;
}

export async function uploadJson(json: object): Promise<string> {
  const res = await fetch(`${PINATA_BASE}/pinning/pinJSONToIPFS`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers(),
    },
    body: JSON.stringify({ pinataContent: json }),
  });

  if (!res.ok) throw new Error(`Pinata JSON upload failed: ${res.statusText}`);
  const data = await res.json();
  return data.IpfsHash as string;
}

export function ipfsUrl(cid: string): string {
  return `${process.env.NEXT_PUBLIC_IPFS_GATEWAY ?? "https://gateway.pinata.cloud/ipfs"}/${cid}`;
}
