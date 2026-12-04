import type { Metadata } from "next";
import { UserSettingsForm } from "@/components/user-settings-form";

export const metadata: Metadata = {
  title: "Settings",
  description: "Update your name, email, and notification preferences.",
};

export default function SettingsPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-10 font-sans sm:px-6 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
      <p className="mt-2 text-base leading-7 text-zinc-600 dark:text-zinc-400">
        Update your name, email, and the notifications you want to receive.
      </p>
      <UserSettingsForm />
    </main>
  );
}
