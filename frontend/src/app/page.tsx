import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-16 font-sans sm:px-6">
      <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Account</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Your profile</h1>
      <p className="mt-3 max-w-md text-base leading-7 text-zinc-600 dark:text-zinc-400">
        Keep your name and email up to date, and choose which notifications you
        want to receive.
      </p>
      <Link
        href="/settings"
        className="mt-8 inline-flex h-11 w-fit items-center justify-center rounded-full bg-foreground px-5 text-sm font-medium text-background"
      >
        Open settings
      </Link>
    </main>
  );
}
