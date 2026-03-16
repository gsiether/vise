"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-2">
          Something went wrong
        </h2>
        <p className="text-slate-600 text-sm mb-6 text-center">{error.message}</p>
        <button
          onClick={reset}
          className="px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700"
        >
          Try again
        </button>
      </body>
    </html>
  );
}
