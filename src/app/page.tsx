import Link from "next/link";

export default function HomePage() {
  return (
    <section className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4 gap-6">
      <h1 className="text-5xl font-bold tracking-tight text-white">
        Publish. Own. Earn.
      </h1>
      <p className="text-xl text-gray-400 max-w-xl">
        StarInk is the decentralized publishing platform where authors keep
        their royalties and readers truly own their books — powered by Stellar.
      </p>
      <div className="flex gap-4 mt-4">
        <Link
          href="/marketplace"
          className="px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold transition"
        >
          Browse Books
        </Link>
        <Link
          href="/dashboard"
          className="px-6 py-3 rounded-xl border border-gray-600 hover:border-brand-500 text-gray-200 font-semibold transition"
        >
          Publish a Book
        </Link>
      </div>
    </section>
  );
}
