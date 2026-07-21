export type SfxName = 'meow' | 'scratch' | 'chime' | 'pass';

const SFX_FILES: Record<SfxName, string> = {
  meow: '/sfx/meow.mp3',
  scratch: '/sfx/scratch.mp3',
  chime: '/sfx/chime.mp3',
  pass: '/sfx/pass.mp3',
};

export class AudioManager {
  private context: AudioContext | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private muted = false;

  constructor(private createContext: () => AudioContext = () => new AudioContext()) {}

  async preload(fetchImpl: typeof fetch = fetch): Promise<void> {
    this.context = this.createContext();
    const context = this.context;
    await Promise.all(
      (Object.keys(SFX_FILES) as SfxName[]).map(async (name) => {
        const response = await fetchImpl(SFX_FILES[name]);
        const arrayBuffer = await response.arrayBuffer();
        const buffer = await context.decodeAudioData(arrayBuffer);
        this.buffers.set(name, buffer as AudioBuffer);
      })
    );
  }

  play(name: SfxName): void {
    if (this.muted || !this.context) return;
    const buffer = this.buffers.get(name);
    if (!buffer) return;
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.context.destination);
    source.start(0);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }
}

export const audioManager = new AudioManager();
