import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UserSettingsForm } from "./user-settings-form";

describe("UserSettingsForm", () => {
  it("shows a required error when the name is empty", async () => {
    const user = userEvent.setup();
    render(<UserSettingsForm />);

    await user.click(screen.getByRole("button", { name: /save settings/i }));

    expect(await screen.findByText("Name is required")).toBeInTheDocument();
  });

  it("rejects an invalid email address", async () => {
    const user = userEvent.setup();
    render(<UserSettingsForm />);

    await user.type(screen.getByLabelText(/full name/i), "Chiranjeevi");
    await user.type(screen.getByLabelText(/email address/i), "not-an-email");
    await user.click(screen.getByRole("button", { name: /save settings/i }));

    expect(
      await screen.findByText("Enter a valid email address"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows success after valid form submission", async () => {
    const user = userEvent.setup();
    render(<UserSettingsForm />);

    await user.type(screen.getByLabelText(/full name/i), "Chiranjeevi Peddikotla");
    await user.type(screen.getByLabelText(/email address/i), "chiru@example.com");
    await user.click(screen.getByRole("button", { name: /save settings/i }));

    expect(
      await screen.findByRole("status"),
    ).toHaveTextContent("Settings saved successfully");
  });

  it("starts with notifications unchecked and allows changing the preference", async () => {
    const user = userEvent.setup();
    render(<UserSettingsForm />);

    const checkbox = screen.getByRole("checkbox", {
      name: /receive product update notifications/i,
    });

    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);

    expect(checkbox).toBeChecked();
  });

  it("rejects a one-character name", async () => {
    const user = userEvent.setup();
    render(<UserSettingsForm />);

    await user.type(screen.getByLabelText(/full name/i), "A");
    await user.type(screen.getByLabelText(/email address/i), "chiru@example.com");
    await user.click(screen.getByRole("button", { name: /save settings/i }));

    expect(
      await screen.findByText("Name must be at least 2 characters"),
    ).toBeInTheDocument();
  });
});
