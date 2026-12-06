export function getFriendlyChatError(error: Error | undefined): string {
  const message = error?.message?.toLowerCase() ?? "";

  if (
    message.includes("429") ||
    message.includes("rate limit") ||
    message.includes("rate_limit") ||
    message.includes("too many requests") ||
    message.includes("rate limited")
  ) {
    return "Too many requests were received. Wait a few seconds, then retry this assessment.";
  }

  if (
    message.includes("failed to fetch") ||
    message.includes("network") ||
    message.includes("load failed") ||
    message.includes("connection") ||
    message.includes("aborted")
  ) {
    return "The connection was interrupted. Check your internet connection, then retry the failed request.";
  }

  if (
    message.includes("503") ||
    message.includes("502") ||
    message.includes("provider") ||
    message.includes("unavailable")
  ) {
    return "The AI service is temporarily unavailable. Your project details are still here. Please retry shortly.";
  }

  return "The response could not be completed. Your project details are still here. Retry the failed request.";
}
