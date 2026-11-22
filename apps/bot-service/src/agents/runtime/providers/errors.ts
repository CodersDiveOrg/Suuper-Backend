/**
 * Turns a provider error (often a JSON blob like Gemini's
 * `{"error":{"code":503,"message":"..."}}`) into a sentence people can read.
 */
export function friendlyAiError(err: unknown): string {
  const raw = String((err as Error)?.message ?? err ?? "");
  const status =
    typeof (err as { status?: unknown })?.status === "number"
      ? ((err as { status: number }).status)
      : Number(/"code"\s*:\s*(\d{3})/.exec(raw)?.[1]) || undefined;

  if (status === 503 || status === 502 || status === 504 || /high demand|overloaded|UNAVAILABLE/i.test(raw)) {
    return "The AI model is busy right now because of high demand. Please try again in a minute.";
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|rate limit/i.test(raw)) {
    return "The AI model is getting too many requests right now. Please wait a moment and try again.";
  }
  if (status === 401 || status === 403 || /API key not valid|PERMISSION_DENIED|invalid.*api key/i.test(raw)) {
    return "The AI key was rejected. Check it under Settings → AI Models.";
  }
  if (status && status >= 500) return "The AI provider had a problem. Please try again.";
  // Plain readable messages (our own 400s) pass through; JSON blobs don't.
  if (raw && !/^\s*[{[]/.test(raw)) return raw;
  return "Something went wrong talking to the AI model. Please try again.";
}
