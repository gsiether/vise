"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[var(--surface)]">
      <h2 className="text-xl font-bold text-[var(--dark-text)] mb-2">
        Something went wrong
      </h2>
      <p className="text-[var(--muted)] text-sm mb-6 text-center">
        {error.message}
      </p>
      <button
        onClick={reset}
        className="px-6 py-3 rounded-xl bg-[var(--primary)] text-white font-medium hover:bg-[var(--primary-hover)]"
      >
        Try again
      </button>
    </div>
  );
}
