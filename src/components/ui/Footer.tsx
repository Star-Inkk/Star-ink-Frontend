export function Footer() {
  return (
    <footer className="border-t border-gray-800 py-8 text-center text-sm text-gray-600">
      <p>
        © {new Date().getFullYear()} StarInk — Built on{" "}
        <a
          href="https://stellar.org"
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-500 hover:underline"
        >
          Stellar
        </a>
      </p>
    </footer>
  );
}
