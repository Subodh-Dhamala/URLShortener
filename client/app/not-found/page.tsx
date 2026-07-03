export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <h1 className="mb-2 text-5xl font-bold text-red-500">404</h1>

      <h2 className="mb-4 text-2xl font-semibold">
        Link Not Found!
      </h2>

      <p className="mb-8 text-gray-600">
        The short link you're looking for doesn't exist.
      </p>

      <a
        href="/"
        className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-500"
      >
        Go Home
      </a>
    </div>
  );
}