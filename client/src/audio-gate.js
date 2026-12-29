/**
 * Lightweight client-side speech gate. Manual mode bills every submitted frame,
 * including silence, so skip leading/trailing silence while keeping short pauses
 * inside an utterance intact.
 */
export function createSilenceGate({
  startThreshold = 0.004,
  holdThreshold = 0.002,
  hangoverMs = 900,
  sampleRate = 16000,
} = {}) {
  let active = false;
  let silentMs = 0;
  return {
    process(samples) {
      if (!samples || samples.length === 0) return false;
      let energy = 0;
      for (let index = 0; index < samples.length; index += 1) {
        energy += samples[index] * samples[index];
      }
      const rms = Math.sqrt(energy / samples.length);
      if (!active) {
        if (rms < startThreshold) return false;
        active = true;
        silentMs = 0;
      }
      if (rms < holdThreshold) {
        silentMs += (samples.length / sampleRate) * 1000;
        if (silentMs >= hangoverMs) {
          active = false;
          silentMs = 0;
        }
      } else {
        silentMs = 0;
      }
      return true;
    },
    reset() {
      active = false;
      silentMs = 0;
    },
    get active() {
      return active;
    },
  };
}
