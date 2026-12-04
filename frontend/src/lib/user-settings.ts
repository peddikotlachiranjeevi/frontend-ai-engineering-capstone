export type NotificationPreferences = {
  accountActivity: boolean;
  productUpdates: boolean;
  weeklyDigest: boolean;
};

export type UserSettings = {
  name: string;
  email: string;
  notifications: NotificationPreferences;
};

export type SettingsField = "name" | "email";

export type SettingsErrors = Partial<Record<SettingsField, string>>;

export const SETTINGS_STORAGE_KEY = "user-settings";

export const defaultUserSettings: UserSettings = {
  name: "",
  email: "",
  notifications: {
    accountActivity: true,
    productUpdates: true,
    weeklyDigest: false,
  },
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function normalizeSettings(settings: UserSettings): UserSettings {
  return {
    name: settings.name.trim(),
    email: settings.email.trim(),
    notifications: { ...settings.notifications },
  };
}

export function validateSettings(settings: UserSettings): SettingsErrors {
  const errors: SettingsErrors = {};
  const name = settings.name.trim();
  const email = settings.email.trim();

  if (!name) {
    errors.name = "Enter your name.";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters.";
  } else if (name.length > 80) {
    errors.name = "Name must be 80 characters or fewer.";
  }

  if (!email) {
    errors.email = "Enter your email address.";
  } else if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  return errors;
}

export function settingsAreEqual(left: UserSettings, right: UserSettings): boolean {
  return (
    left.name === right.name &&
    left.email === right.email &&
    left.notifications.accountActivity === right.notifications.accountActivity &&
    left.notifications.productUpdates === right.notifications.productUpdates &&
    left.notifications.weeklyDigest === right.notifications.weeklyDigest
  );
}

export function parseStoredSettings(value: unknown): UserSettings | null {
  if (!isRecord(value) || !isRecord(value.notifications)) {
    return null;
  }

  const { name, email, notifications } = value;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof notifications.accountActivity !== "boolean" ||
    typeof notifications.productUpdates !== "boolean" ||
    typeof notifications.weeklyDigest !== "boolean"
  ) {
    return null;
  }

  return {
    name,
    email,
    notifications: {
      accountActivity: notifications.accountActivity,
      productUpdates: notifications.productUpdates,
      weeklyDigest: notifications.weeklyDigest,
    },
  };
}

const storageListeners = new Set<() => void>();

export function subscribeToStoredSettings(listener: () => void): () => void {
  storageListeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key === SETTINGS_STORAGE_KEY || event.key === null) {
      listener();
    }
  };

  window.addEventListener("storage", onStorage);

  return () => {
    storageListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getStoredSettingsSnapshot(): string | null {
  try {
    return window.localStorage.getItem(SETTINGS_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredSettingsServerSnapshot(): null {
  return null;
}

export function subscribeToHydration(): () => void {
  return () => {};
}

export function getHydratedSnapshot(): boolean {
  return true;
}

export function getHydratedServerSnapshot(): boolean {
  return false;
}

export function readSettingsSnapshot(raw: string | null): {
  settings: UserSettings | null;
  invalid: boolean;
} {
  if (!raw) {
    return { settings: null, invalid: false };
  }

  try {
    const settings = parseStoredSettings(JSON.parse(raw) as unknown);
    return settings
      ? { settings, invalid: false }
      : { settings: null, invalid: true };
  } catch {
    return { settings: null, invalid: true };
  }
}

export function writeStoredSettings(settings: UserSettings): void {
  window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  storageListeners.forEach((listener) => listener());
}
