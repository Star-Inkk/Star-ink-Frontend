import Image from "next/image";
import Link from "next/link";
import { IPFS_GATEWAY } from "@/constants";
import type { Book } from "@/types";

export function BookCard({ book }: { book: Book }) {
  return (
    <Link
      href={`/marketplace/${book.id}`}
      className="group flex flex-col rounded-2xl overflow-hidden bg-gray-900 border border-gray-800 hover:border-brand-500 transition"
    >
      <div className="relative aspect-[3/4] w-full bg-gray-800">
        <Image
          src={`${IPFS_GATEWAY}/${book.coverCid}`}
          alt={book.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-4 flex flex-col gap-1">
        <h3 className="font-semibold text-white truncate">{book.title}</h3>
        <p className="text-sm text-gray-400 truncate">{book.author}</p>
        <span className="mt-2 text-brand-500 font-bold">{book.price} USDC</span>
      </div>
    </Link>
  );
}
