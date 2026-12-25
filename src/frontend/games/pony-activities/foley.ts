// Short filtered noise bursts for brushing and crunching. No microphone or external audio.
export function createFoley() {
  let context: AudioContext | undefined;
  function play(brush: boolean) {
    try {
      const ctx = (context ??= new AudioContext());
      void ctx.resume().catch(() => undefined);
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.32), ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      for (const delay of brush ? [0.1, 0.42, 0.74, 1.06] : [0.68, 0.78, 1.04]) {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = brush ? 3200 : 1600;
        const gain = ctx.createGain();
        const t = ctx.currentTime + delay;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(brush ? 0.07 : 0.14, t + (brush ? 0.1 : 0.004));
        gain.gain.exponentialRampToValueAtTime(0.0001, t + (brush ? 0.31 : 0.14));
        source.connect(filter).connect(gain).connect(ctx.destination);
        source.start(t);
      }
    } catch {
      /* Sound is optional. */
    }
  }
  return {
    play,
    pause: () => void context?.suspend().catch(() => undefined),
    resume: () => void context?.resume().catch(() => undefined),
    dispose: () => void context?.close().catch(() => undefined),
  };
}
