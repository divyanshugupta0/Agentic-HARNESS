const USER_MEMORY_KEY = 'agentic_harness_private_user_memory_v1';
export const MAX_USER_MEMORY_CHARS = 4000;

export const userMemory = {
  get() {
    try {
      return typeof localStorage === 'undefined'
        ? ''
        : String(localStorage.getItem(USER_MEMORY_KEY) || '').slice(0, MAX_USER_MEMORY_CHARS);
    } catch (_) {
      return '';
    }
  },

  save(value) {
    const text = String(value || '').slice(0, MAX_USER_MEMORY_CHARS);
    try {
      if (typeof localStorage === 'undefined') return false;
      if (text.trim()) localStorage.setItem(USER_MEMORY_KEY, text);
      else localStorage.removeItem(USER_MEMORY_KEY);
      return true;
    } catch (_) {
      return false;
    }
  },

  clear() {
    return this.save('');
  }
};
