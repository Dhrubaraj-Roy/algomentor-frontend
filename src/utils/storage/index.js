import { CHAT_STORAGE_KEY, CODE_DRAFT_PREFIX } from "@/constants/storageKeys";

/**
 * Removes user-scoped cached conversations and editor code drafts from localStorage.
 */
export const clearUserSessionStorage = () => {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.removeItem(CHAT_STORAGE_KEY);
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith(CODE_DRAFT_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => localStorage.removeItem(key));
  } catch (_) {}
};

export const getCodeDraft = (problemId, lang) => {
  try {
    const saved = localStorage.getItem(`${CODE_DRAFT_PREFIX}${problemId}_${lang}`);
    return saved !== null && saved !== "" ? saved : null;
  } catch (_) {
    return null;
  }
};

export const setCodeDraft = (problemId, lang, value) => {
  try {
    localStorage.setItem(`${CODE_DRAFT_PREFIX}${problemId}_${lang}`, value);
  } catch (_) {}
};

export const removeCodeDraft = (problemId, lang) => {
  try {
    localStorage.removeItem(`${CODE_DRAFT_PREFIX}${problemId}_${lang}`);
  } catch (_) {}
};
