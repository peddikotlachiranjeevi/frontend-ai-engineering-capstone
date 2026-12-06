import { expect, test } from "@playwright/test";

test("chat sends a message and renders a mocked streamed response", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.clear();
  });

  let interceptedRequests = 0;

  await page.route("**/api/chat", async (route) => {
    interceptedRequests += 1;

    const requestBody = route.request().postDataJSON() as {
      messages?: Array<{ role?: string }>;
    };

    expect(requestBody.messages?.at(-1)?.role).toBe("user");

    const messageId = "mock-assistant-message";
    const textId = "mock-assistant-text";

    const chunks = [
      { type: "start", messageId },
      { type: "text-start", id: textId },
      {
        type: "text-delta",
        id: textId,
        delta: "Mocked assistant response from the test route.",
      },
      { type: "text-end", id: textId },
      { type: "finish", finishReason: "stop" },
    ];

    const body =
      chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("") +
      "data: [DONE]\n\n";

    await route.fulfill({
      status: 200,
      contentType: "text/event-stream; charset=utf-8",
      headers: {
        "x-vercel-ai-ui-message-stream": "v1",
        "cache-control": "no-cache",
      },
      body,
    });
  });

  await page.goto("/chat");

  const textbox = page.getByRole("textbox", { name: "Write your message" });
  await expect(textbox).toBeEnabled();
  await textbox.fill("Explain React testing in simple terms.");

  await page.getByRole("button", { name: "Send message" }).click();

  await expect(
    page.getByText("Mocked assistant response from the test route."),
  ).toBeVisible();

  expect(interceptedRequests).toBe(1);
});