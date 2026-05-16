import Link from "next/link";
import { ConnectWallet } from "@/components/auth/ConnectWallet";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-800 bg-gray-950/80 backdrop-blur">
      <nav className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-white tracking-tight">
          Star<span className="text-brand-500">Ink</span>
        </Link>
        <div className="flex items-center gap-6">
          <Link href="/marketplace" className="text-sm text-gray-400 hover:text-white transition">
            Marketplace
          </Link>
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white transition">
            Publish
          </Link>
          <ConnectWallet />
        </div>
      </nav>
    </header>
  );
}
