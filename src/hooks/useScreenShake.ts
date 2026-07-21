import { useCallback, useState } from 'react';

const SHAKE_DURATION_MS = 400;

export function useScreenShake() {
  const [shaking, setShaking] = useState(false);

  const triggerShake = useCallback(() => {
    setShaking(true);
    setTimeout(() => setShaking(false), SHAKE_DURATION_MS);
  }, []);

  return { shaking, triggerShake };
}
