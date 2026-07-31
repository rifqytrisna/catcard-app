import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AudioManager } from './audioManager';

function createFakeContext() {
  const fakeSource = { connect: vi.fn(), start: vi.fn(), buffer: null as unknown };
  return {
    destination: {},
    decodeAudioData: vi.fn().mockResolvedValue({ duration: 0.5 }),
    createBufferSource: vi.fn().mockReturnValue(fakeSource),
    __fakeSource: fakeSource,
  };
}

function fakeFetch() {
  return vi.fn().mockResolvedValue({ arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) });
}

describe('AudioManager', () => {
  let fakeContext: ReturnType<typeof createFakeContext>;
  let manager: AudioManager;

  beforeEach(() => {
    fakeContext = createFakeContext();
    manager = new AudioManager(() => fakeContext as unknown as AudioContext);
  });

  it('preloads all 21 sfx buffers', async () => {
    await manager.preload(fakeFetch() as unknown as typeof fetch);
    expect(fakeContext.decodeAudioData).toHaveBeenCalledTimes(21);
  });

  it('plays a loaded sound by creating and starting a buffer source', async () => {
    await manager.preload(fakeFetch() as unknown as typeof fetch);
    manager.play('meow');
    expect(fakeContext.createBufferSource).toHaveBeenCalledTimes(1);
    expect(fakeContext.__fakeSource.start).toHaveBeenCalledWith(0);
  });

  it('does nothing when muted', async () => {
    await manager.preload(fakeFetch() as unknown as typeof fetch);
    manager.setMuted(true);
    manager.play('meow');
    expect(fakeContext.createBufferSource).not.toHaveBeenCalled();
  });

  it('does nothing before preload has run', () => {
    manager.play('meow');
    expect(fakeContext.createBufferSource).not.toHaveBeenCalled();
  });
});
