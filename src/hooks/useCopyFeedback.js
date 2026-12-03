import { useState, useRef, useEffect, useCallback } from "react";
import { copyToClipboard } from "@/utils/clipboard";

/**
 * Copies text to clipboard and tracks temporary copied state (by boolean or item id).
 */
export const useCopyFeedback = (durationMs = 2000) => {
  const [copiedId, setCopiedId] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copyText = useCallback(
    async (text, id = true) => {
      const success = await copyToClipboard(text);
      if (success) {
        setCopiedId(id);
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
        timerRef.current = setTimeout(() => setCopiedId(null), durationMs);
      }
      return success;
    },
    [durationMs]
  );

  return {
    copied: Boolean(copiedId),
    copiedId,
    copyText,
  };
};
