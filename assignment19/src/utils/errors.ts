// fetch gives "Failed to fetch" (web) or "Network request failed" (native) when offline.
export function readableError(error: unknown): string {
  const message =
    error && typeof error === 'object' && 'message' in error
      ? String(error.message)
      : '';

  if (/failed to fetch|network request failed|load failed/i.test(message)) {
    return 'No connection to the CampusStore server. Check your internet and try again.';
  }
  return message || 'Something went wrong. Please try again.';
}
