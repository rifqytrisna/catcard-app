import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { audioManager } from '../audio/audioManager';
import { useMuted } from './useMuted';

vi.mock('../audio/audioManager', () => ({
  audioManager: { setMuted: vi.fn() },
}));

const STORAGE_KEY = 'catcard-muted';

beforeEach(() => {
  localStorage.clear();
  vi.mocked(audioManager.setMuted).mockClear();
});

describe('useMuted', () => {
  it('defaults to unmuted when LocalStorage has no saved preference', () => {
    const { result } = renderHook(() => useMuted());
    expect(result.current.muted).toBe(false);
    expect(audioManager.setMuted).toHaveBeenCalledWith(false);
  });

  it('restores a saved muted preference from LocalStorage on mount', () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    const { result } = renderHook(() => useMuted());
    expect(result.current.muted).toBe(true);
    expect(audioManager.setMuted).toHaveBeenCalledWith(true);
  });

  it('toggles muted state, updates audioManager, and persists to LocalStorage', () => {
    const { result } = renderHook(() => useMuted());

    act(() => result.current.toggleMuted());
    expect(result.current.muted).toBe(true);
    expect(audioManager.setMuted).toHaveBeenCalledWith(true);
    expect(localStorage.getItem(STORAGE_KEY)).toBe('true');

    act(() => result.current.toggleMuted());
    expect(result.current.muted).toBe(false);
    expect(localStorage.getItem(STORAGE_KEY)).toBe('false');
  });
});
