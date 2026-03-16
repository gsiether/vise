import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[var(--surface)]">
      <h2 className="text-xl font-bold text-[var(--dark-text)] mb-2">
        Page not found
      </h2>
      <p className="text-[var(--muted)] text-sm mb-6">
        The page you&apos;re looking for doesn&apos;t exist.
      </p>
      <Link
        href="/"
        className="px-6 py-3 rounded-xl bg-[var(--primary)] text-white font-medium hover:bg-[var(--primary-hover)]"
      >
        Go home
      </Link>
    </div>
  );
}
