import { useEffect, useState } from "react";

interface UseSessionCountdownOptions {
  durationMinutes: number;
  onExpire?: () => void;
}

export function useSessionCountdown({
  durationMinutes,
  onExpire,
}: UseSessionCountdownOptions) {
  const [remainingSec, setRemainingSec] = useState(() => durationMinutes * 60);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          onExpire?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [onExpire]);

  return remainingSec;
}
