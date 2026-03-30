import { useEffect, useRef } from "react";

export function usePolling(callback, intervalMs, enabled = true) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled || !intervalMs || intervalMs <= 0) {
      return undefined;
    }

    const id = setInterval(() => {
      callbackRef.current?.();
    }, intervalMs);

    return () => clearInterval(id);
  }, [intervalMs, enabled]);
}
