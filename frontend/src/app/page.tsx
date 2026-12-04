import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="max-w-xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
          Frontend AI Engineering
        </p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950">
          Settings form workflow drill
        </h1>
        <p className="mt-4 text-slate-600">
          Explore a typed, validated and accessible user settings form.
        </p>
        <Link
          href="/settings"
          className="mt-8 inline-flex rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Open user settings
        </Link>
      </div>
    </main>
  );
}
