export default function ExpiredPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <h1 className="mb-2 text-5xl font-bold text-blue-600">
        Link Expired
      </h1>

      <p className="mb-8 text-gray-600">
        This short link has expired and is no longer available.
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