import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, userApi } from '../services/api';

const AuthContext = createContext(null);
const THEME_KEY = 'taskflow-theme';

function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage unavailable */ }
}
function savedTheme() {
  try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until the first /auth/me check finishes
  const [theme, setThemeState] = useState(savedTheme);

  // Restore the session from the HttpOnly cookie on page load.
  useEffect(() => {
    authApi.me()
      .then((r) => { setUser(r.user); if (r.user.themePreference) { applyTheme(r.user.themePreference); setThemeState(r.user.themePreference); } })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // If any API call reports an expired session, drop back to logged-out state.
  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('taskflow:unauthorized', onUnauthorized);
    return () => window.removeEventListener('taskflow:unauthorized', onUnauthorized);
  }, []);

  const adopt = useCallback((u) => {
    setUser(u);
    if (u.themePreference) { applyTheme(u.themePreference); setThemeState(u.themePreference); }
  }, []);

  const login = useCallback(async (data) => adopt((await authApi.login(data)).user), [adopt]);
  const register = useCallback(async (data) => adopt((await authApi.register(data)).user), [adopt]);
  const logout = useCallback(async () => {
    try { await authApi.logout(); } finally { setUser(null); }
  }, []);

  const updateProfile = useCallback(async (data) => {
    const r = await userApi.updateProfile({ fullName: user.fullName, ...data });
    setUser(r.user);
    return r.user;
  }, [user]);

  const setTheme = useCallback(async (next) => {
    applyTheme(next);
    setThemeState(next);
    if (user) { try { await updateProfile({ themePreference: next }); } catch { /* local choice still applies */ } }
  }, [user, updateProfile]);

  const value = useMemo(
    () => ({ user, loading, theme, setTheme, login, register, logout, updateProfile }),
    [user, loading, theme, setTheme, login, register, logout, updateProfile]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
