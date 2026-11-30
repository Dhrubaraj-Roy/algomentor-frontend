const CHAT_STORAGE_KEY = "dsa_chat_conversations";
const CODE_DRAFT_PREFIX = "code_";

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
