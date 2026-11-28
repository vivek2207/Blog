/**
 * Local flags only. A hosted flag service would send usage off the device.
 * See ADR-002.
 */
export const flags = {
  baselineHoldout: true,
  cloudTranscription: false,
  serverStorage: false,
  phoneHomeAnalytics: false,
} as const;
