export type SfxName =
  | 'meow'
  | 'pass'
  | 'special-cakar-maut'
  | 'special-lari-tidur'
  | 'special-beri-vitamin'
  | 'special-mengeong-keras'
  | 'special-cakar-ganda'
  | 'special-gigitan-kilat'
  | 'special-perisai-kokoh'
  | 'special-vitamin-super'
  | 'special-susu-hangat'
  | 'special-amukan-liar'
  | 'special-desisan-marah'
  | 'special-cakar-beku'
  | 'special-tarik-napas'
  | 'special-copot-perisai'
  | 'special-curi-kartu'
  | 'special-semangat-tim'
  | 'special-wabah-penyakit'
  | 'special-mandi-bersih'
  | 'special-curi-semangat';

const SFX_FILES: Record<SfxName, string> = {
  meow: '/sfx/meow.mp3',
  pass: '/sfx/pass.mp3',
  'special-cakar-maut': '/sfx/special-cakar-maut.mp3',
  'special-lari-tidur': '/sfx/special-lari-tidur.mp3',
  'special-beri-vitamin': '/sfx/special-beri-vitamin.mp3',
  'special-mengeong-keras': '/sfx/special-mengeong-keras.mp3',
  'special-cakar-ganda': '/sfx/special-cakar-ganda.mp3',
  'special-gigitan-kilat': '/sfx/special-gigitan-kilat.mp3',
  'special-perisai-kokoh': '/sfx/special-perisai-kokoh.mp3',
  'special-vitamin-super': '/sfx/special-vitamin-super.mp3',
  'special-susu-hangat': '/sfx/special-susu-hangat.mp3',
  'special-amukan-liar': '/sfx/special-amukan-liar.mp3',
  'special-desisan-marah': '/sfx/special-desisan-marah.mp3',
  'special-cakar-beku': '/sfx/special-cakar-beku.mp3',
  'special-tarik-napas': '/sfx/special-tarik-napas.mp3',
  'special-copot-perisai': '/sfx/special-copot-perisai.mp3',
  'special-curi-kartu': '/sfx/special-curi-kartu.mp3',
  'special-semangat-tim': '/sfx/special-semangat-tim.mp3',
  'special-wabah-penyakit': '/sfx/special-wabah-penyakit.mp3',
  'special-mandi-bersih': '/sfx/special-mandi-bersih.mp3',
  'special-curi-semangat': '/sfx/special-curi-semangat.mp3',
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
