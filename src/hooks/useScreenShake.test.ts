import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useScreenShake } from './useScreenShake';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useScreenShake', () => {
  it('starts with shaking false', () => {
    const { result } = renderHook(() => useScreenShake());
    expect(result.current.shaking).toBe(false);
  });

  it('sets shaking true immediately after triggerShake, then false after 400ms', () => {
    const { result } = renderHook(() => useScreenShake());
    act(() => result.current.triggerShake());
    expect(result.current.shaking).toBe(true);
    act(() => vi.advanceTimersByTime(400));
    expect(result.current.shaking).toBe(false);
  });
});
