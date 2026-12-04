"use client";

import { useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import {
  defaultUserSettings,
  getHydratedServerSnapshot,
  getHydratedSnapshot,
  getStoredSettingsServerSnapshot,
  getStoredSettingsSnapshot,
  normalizeSettings,
  readSettingsSnapshot,
  settingsAreEqual,
  subscribeToHydration,
  subscribeToStoredSettings,
  validateSettings,
  writeStoredSettings,
  type SettingsErrors,
  type SettingsField,
  type UserSettings,
} from "@/lib/user-settings";

type FormStatus =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | null;

const preferences = [
  {
    key: "accountActivity",
    label: "Account activity",
    description: "Security alerts and important account notices.",
  },
  {
    key: "productUpdates",
    label: "Product updates",
    description: "New features, tips, and product announcements.",
  },
  {
    key: "weeklyDigest",
    label: "Weekly digest",
    description: "One summary email each week instead of separate updates.",
  },
] as const;

export function UserSettingsForm() {
  const formId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getHydratedServerSnapshot,
  );
  const storedRaw = useSyncExternalStore(
    subscribeToStoredSettings,
    getStoredSettingsSnapshot,
    getStoredSettingsServerSnapshot,
  );
  const stored = readSettingsSnapshot(hydrated ? storedRaw : null);
  const saved = stored.settings ?? defaultUserSettings;
  const [draft, setDraft] = useState<UserSettings | null>(null);
  const [errors, setErrors] = useState<SettingsErrors>({});
  const [status, setStatus] = useState<FormStatus>(null);
  const [saving, setSaving] = useState(false);
  const values = draft ?? saved;
  const dirty = draft !== null && !settingsAreEqual(draft, saved);
  const errorEntries = Object.entries(errors) as [SettingsField, string][];

  function updateValues(next: UserSettings) {
    setDraft(settingsAreEqual(next, saved) ? null : next);
    setStatus(null);
  }

  function updateField(field: SettingsField, value: string) {
    updateValues({ ...values, [field]: value });
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function updatePreference(
    key: (typeof preferences)[number]["key"],
    checked: boolean,
  ) {
    updateValues({
      ...values,
      notifications: { ...values.notifications, [key]: checked },
    });
  }

  function focusField(field: SettingsField) {
    const target = field === "name" ? nameRef.current : emailRef.current;
    target?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateSettings(values);
    setErrors(nextErrors);

    const firstInvalid = (Object.keys(nextErrors) as SettingsField[])[0];
    if (firstInvalid) {
      setStatus({
        type: "error",
        message: "Fix the highlighted fields before saving.",
      });
      focusField(firstInvalid);
      return;
    }

    const next = normalizeSettings(values);
    setSaving(true);
    setStatus(null);

    try {
      await new Promise((resolve) => {
        window.setTimeout(resolve, 350);
      });
      writeStoredSettings(next);
      setDraft(null);
      setStatus({ type: "success", message: "Settings saved." });
    } catch {
      setStatus({
        type: "error",
        message: "Settings could not be saved. Try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    setDraft(null);
    setErrors({});
    setStatus(null);
    nameRef.current?.focus();
  }

  if (!hydrated) {
    return (
      <p className="mt-8 text-sm text-zinc-600 dark:text-zinc-400" role="status">
        Loading your settings…
      </p>
    );
  }

  return (
    <form
      className="mt-8 space-y-8"
      noValidate
      onSubmit={handleSubmit}
      aria-describedby={status ? `${formId}-status` : undefined}
    >
      {stored.invalid ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          Saved settings could not be loaded. Enter them again to replace the saved copy.
        </p>
      ) : null}

      {!stored.settings && !stored.invalid && !status && !dirty ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          You have not saved settings yet.
        </p>
      ) : null}

      {status ? (
        <p
          id={`${formId}-status`}
          role={status.type === "error" ? "alert" : "status"}
          className={
            status.type === "error"
              ? "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
              : "rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
          }
        >
          {status.message}
        </p>
      ) : null}

      {errorEntries.length > 0 ? (
        <div className="rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800">
          <p className="font-medium">Check these fields:</p>
          <ul className="mt-1 list-disc pl-5">
            {errorEntries.map(([field, message]) => (
              <li key={field}>
                <a
                  href={`#${formId}-${field}`}
                  className="underline"
                  onClick={(event) => {
                    event.preventDefault();
                    focusField(field);
                  }}
                >
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="space-y-5">
        <div>
          <label htmlFor={`${formId}-name`} className="block text-sm font-medium">
            Name
          </label>
          <input
            ref={nameRef}
            id={`${formId}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            value={values.name}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? `${formId}-name-error` : undefined}
            onChange={(event) => updateField("name", event.target.value)}
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-zinc-100"
          />
          {errors.name ? (
            <p id={`${formId}-name-error`} className="mt-1.5 text-sm text-red-700 dark:text-red-300">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`${formId}-email`} className="block text-sm font-medium">
            Email
          </label>
          <input
            ref={emailRef}
            id={`${formId}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            inputMode="email"
            value={values.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? `${formId}-email-error` : undefined}
            onChange={(event) => updateField("email", event.target.value)}
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-zinc-100"
          />
          {errors.email ? (
            <p id={`${formId}-email-error`} className="mt-1.5 text-sm text-red-700 dark:text-red-300">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <fieldset className="space-y-1">
        <legend className="text-sm font-medium">Notification preferences</legend>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Choose which emails you want to receive.
        </p>
        <div className="mt-3 divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {preferences.map((preference) => {
            const inputId = `${formId}-${preference.key}`;
            const descriptionId = `${inputId}-description`;

            return (
              <div key={preference.key} className="flex items-start gap-4 px-3 py-3">
                <input
                  id={inputId}
                  name={preference.key}
                  type="checkbox"
                  checked={values.notifications[preference.key]}
                  aria-describedby={descriptionId}
                  onChange={(event) =>
                    updatePreference(preference.key, event.target.checked)
                  }
                  className="mt-1 size-4 accent-zinc-900 dark:accent-zinc-100"
                />
                <div>
                  <label htmlFor={inputId} className="text-sm font-medium">
                    {preference.label}
                  </label>
                  <p id={descriptionId} className="text-sm text-zinc-600 dark:text-zinc-400">
                    {preference.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={handleReset}
          disabled={!dirty || saving}
          className="inline-flex h-11 items-center justify-center rounded-full border border-zinc-300 px-5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700"
        >
          Discard changes
        </button>
        <button
          type="submit"
          disabled={saving || !dirty}
          className="inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-medium text-background disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}
