"use client";

/**
 * Lightweight optional Web Audio ambient sound generator (soft brown noise).
 * Disabled by default and strictly triggered only by explicit user interaction.
 */
class AmbientSoundController {
  private ctx: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;

  start(volume = 0.08) {
    if (typeof window === "undefined") return;
    this.stop();

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5;
    }

    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    const gain = ctx.createGain();
    gain.gain.value = volume;

    source.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    this.ctx = ctx;
    this.source = source;
    this.gain = gain;
  }

  stop() {
    try {
      this.source?.stop();
      this.source?.disconnect();
      this.gain?.disconnect();
      void this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    } finally {
      this.source = null;
      this.gain = null;
      this.ctx = null;
    }
  }
}

export const ambientSound = new AmbientSoundController();

/**
 * Plays a pleasant repeating chime alarm for 5 seconds when a Pomodoro timer finishes.
 * Uses Web Audio API (no external audio file required).
 */
export function playCompletionAlarm(durationSeconds = 5): void {
  if (typeof window === "undefined") return;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 gentle chime triad

    // Repeat a soft chime every 1.0s for the full 5-second duration
    for (let sec = 0; sec < durationSeconds; sec++) {
      const baseTime = now + sec;
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, baseTime + idx * 0.12);

        gain.gain.setValueAtTime(0.0001, baseTime + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.18, baseTime + idx * 0.12 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, baseTime + idx * 0.12 + 0.55);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(baseTime + idx * 0.12);
        osc.stop(baseTime + idx * 0.12 + 0.6);
      });
    }

    window.setTimeout(() => {
      void ctx.close();
    }, durationSeconds * 1000 + 300);
  } catch {
    // Ignore autoplay or AudioContext errors gracefully
  }
}

/**
 * Triggers a browser notification if granted, with no error if unsupported.
 */
export function sendBrowserNotification(title: string, body: string): void {
  if (
    typeof window !== "undefined" &&
    "Notification" in window &&
    Notification.permission === "granted"
  ) {
    try {
      new Notification(title, {
        body,
        icon: "/icons/icon-192.png",
      });
    } catch {
      // Fallback handled by in-app toast
    }
  }
}
