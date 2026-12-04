import { UserSettingsForm } from "../../components/user-settings-form";

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-16">
      <div className="mx-auto max-w-xl">
        <header className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-700">
            Account
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            User settings
          </h1>
          <p className="mt-3 text-slate-600">
            Manage your profile details and notification preferences.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <UserSettingsForm />
        </section>
      </div>
    </main>
  );
}
