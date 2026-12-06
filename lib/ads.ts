// Publisher verification remains available while ad delivery is paused.
export const ADSENSE_DELIVERY_ENABLED = false;

/** Publisher ID, e.g. "ca-pub-1234567890123456". */
export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || undefined;

/** Ad unit IDs created in AdSense → Ads → By ad unit. A position without an ID renders nothing. */
export const AD_SLOTS = {
  toolTop: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOL_TOP?.trim() || undefined,
  toolBottom: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOL_BOTTOM?.trim() || undefined,
} as const;

export type AdPosition = keyof typeof AD_SLOTS;

/** "ca-pub-123" → "pub-123", the form ads.txt expects. */
export function publisherId(client: string): string {
  return client.replace(/^ca-/, "");
}

/** ads.txt body. Without a client it is a comment-only file (valid, authorizes nobody). */
export function adsTxt(client: string | undefined): string {
  if (!client) {
    return "# Set NEXT_PUBLIC_ADSENSE_CLIENT to publish your AdSense ads.txt line.\n";
  }
  // f08c47fec0942fa0 is Google's fixed certification authority ID for AdSense.
  return `google.com, ${publisherId(client)}, DIRECT, f08c47fec0942fa0\n`;
}
