import { api } from "@/lib/api";
import { BookCard } from "@/components/marketplace/BookCard";

export const revalidate = 60;

export default async function MarketplacePage() {
  const books = await api.books.list().catch(() => []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-8">Browse Books</h1>
      {books.length === 0 ? (
        <p className="text-gray-500">No books listed yet. Be the first to publish!</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
