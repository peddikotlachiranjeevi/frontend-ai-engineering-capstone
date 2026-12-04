"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  userSettingsSchema,
  type UserSettingsValues,
} from "../lib/user-settings-schema";

export function UserSettingsForm() {
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UserSettingsValues>({
    resolver: zodResolver(userSettingsSchema),
    defaultValues: {
      fullName: "",
      email: "",
      productUpdates: false,
    },
  });

  function onSubmit() {
    // This exercise demonstrates client-side validation only.
    // No server persistence or API request is performed.
    setSaved(true);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
    >
      <div>
        <label
          htmlFor="fullName"
          className="mb-2 block text-sm font-medium text-slate-800"
        >
          Full name
        </label>
        <input
          id="fullName"
          type="text"
          autoComplete="name"
          maxLength={60}
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? "fullName-error" : undefined}
          {...register("fullName")}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
        />
        {errors.fullName && (
          <p id="fullName-error" role="alert" className="mt-2 text-sm text-red-700">
            {errors.fullName.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-medium text-slate-800"
        >
          Email address
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
        />
        {errors.email && (
          <p id="email-error" role="alert" className="mt-2 text-sm text-red-700">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 p-4">
        <div className="flex items-start gap-3">
          <input
            id="productUpdates"
            type="checkbox"
            {...register("productUpdates")}
            className="mt-1 size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <div>
            <label
              htmlFor="productUpdates"
              className="cursor-pointer text-sm font-medium text-slate-900"
            >
              Receive product update notifications
            </label>
            <p className="mt-1 text-sm text-slate-600">
              Get occasional emails about new features and product improvements.
            </p>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        Save settings
      </button>

      {saved && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800"
        >
          Settings saved successfully
        </p>
      )}
    </form>
  );
}

