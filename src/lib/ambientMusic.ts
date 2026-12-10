import { INVITATION_CONFIG } from "@/config/invitation";

/**
 * Reproductor de música romántica suave:
 * 1) Si se configura `customMusicUrl` en `src/config/invitation.ts`, reproduce ese MP3.
 * 2) Por defecto, genera en tiempo real un piano eléctrico romántico cálido y envolvente
 *    con progresión de acordes jazz-románticos (Fmaj7 → Dm9 → Bbmaj7 → C9sus4) mediante Web Audio API.
 */

class RomanticAmbientPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private customAudio: HTMLAudioElement | null = null;
  private usingCustomAudio = false;

  // Progresión cálida y romántica en Fa Mayor (frecuencias Hz)
  private readonly progression: number[][] = [
    [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
    [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
    [116.54, 174.61, 220.0, 293.66, 349.23], // Bbmaj7
    [130.81, 196.0, 233.08, 293.66, 329.63], // C9 / C13
  ];

  private readonly melodyNotes: number[] = [
    523.25, 659.25, 587.33, 523.25,
    440.0, 523.25, 587.33, 440.0,
    587.33, 659.25, 698.46, 587.33,
    523.25, 440.0, 392.0, 440.0,
  ];

  async start(): Promise<boolean> {
    if (this.isPlaying) return true;

    // Reproducir MP3 personalizado solo si fue configurado explícitamente
    if (INVITATION_CONFIG.customMusicUrl) {
      try {
        if (!this.customAudio) {
          const audio = new Audio(INVITATION_CONFIG.customMusicUrl);
          audio.loop = true;
          audio.volume = 0.35;
          this.customAudio = audio;
          this.usingCustomAudio = true;
        }
        await this.customAudio.play();
        this.isPlaying = true;
        return true;
      } catch {
        // Fallback al piano romántico sintetizado
      }
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;
        this.masterGain.connect(this.ctx.destination);
      }

      if (this.ctx.state === "suspended") {
        await this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      this.masterGain!.gain.cancelScheduledValues(now);
      this.masterGain!.gain.setValueAtTime(
        Math.max(this.masterGain!.gain.value, 0.0001),
        now
      );
      this.masterGain!.gain.exponentialRampToValueAtTime(0.24, now + 1.6);

      this.isPlaying = true;
      this.scheduleNextPhrase();
      return true;
    } catch {
      return false;
    }
  }

  stop(): void {
    this.isPlaying = false;

    if (this.usingCustomAudio && this.customAudio) {
      this.customAudio.pause();
      return;
    }

    if (this.stepTimer !== null) {
      window.clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(this.masterGain.gain.value, 0.0001),
        now
      );
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    }
  }

  toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.stop();
      return Promise.resolve(false);
    }
    return this.start();
  }

  getPlayingState(): boolean {
    return this.isPlaying;
  }

  private scheduleNextPhrase(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;

    const chord =
      this.progression[Math.floor(this.stepIndex / 4) % this.progression.length];
    const subStep = this.stepIndex % 4;
    const now = this.ctx.currentTime;

    // Al iniciar cada compás, tocar acorde suave tipo piano eléctrico / Rhodes con arpegio delicado
    if (subStep === 0) {
      chord.forEach((freq, idx) => {
        this.playWarmKey(freq, now + idx * 0.14, 3.8, 0.11);
      });
      // Pad etéreo de fondo muy sutil
      this.playSoftPad(chord[0] * 2, now, 4.4, 0.045);
      this.playSoftPad(chord[2] * 2, now + 0.1, 4.4, 0.035);
    }

    // Nota melódica delicada flotando encima
    const melodyFreq =
      this.melodyNotes[this.stepIndex % this.melodyNotes.length];
    this.playWarmKey(melodyFreq, now + 0.22, 1.9, 0.085);

    this.stepIndex += 1;
    this.stepTimer = window.setTimeout(() => {
      this.scheduleNextPhrase();
    }, 1150);
  }

  private playWarmKey(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, startTime);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.14, startTime);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1400, startTime);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + duration);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    harmonic.start(startTime);
    osc.stop(startTime + duration + 0.05);
    harmonic.stop(startTime + duration + 0.05);
  }

  private playSoftPad(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(700, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 1.1);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }
}

export const ambientMusic = new RomanticAmbientPlayer();

/** Sonido elegante de campana suave para la notificación del panel /admin */
export function playAdminNotificationChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.0001, now + i * 0.11);
      gain.gain.linearRampToValueAtTime(0.16, now + i * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.9);
    });
  } catch {
    // Ignorar si el navegador bloquea audio sin interacción previa
  }
}
