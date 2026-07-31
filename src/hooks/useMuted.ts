import { useCallback, useState } from 'react';
import { audioManager } from '../audio/audioManager';

const STORAGE_KEY = 'catcard-muted';

function loadMuted(): boolean {
  return localStorage.getItem(STORAGE_KEY) === 'true';
}

export function useMuted() {
  const [muted, setMuted] = useState(() => {
    const initial = loadMuted();
    audioManager.setMuted(initial);
    return initial;
  });

  const toggleMuted = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioManager.setMuted(next);
      localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  }, []);

  return { muted, toggleMuted };
}
