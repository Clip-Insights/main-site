/*
 * The colour theme preference, shared with the web app through the `ci-theme`
 * cookie (on .clipinsights.org in production) and mirrored in localStorage.
 */

export const THEME_KEY = "ci-theme";
export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

const DARK_QUERY = "(prefers-color-scheme: dark)";
const CHANGE_EVENT = "ci-theme-change";

export function parseTheme(value: unknown): Theme | null {
  return THEMES.find((theme) => theme === value) ?? null;
}

export function themeFromCookie(cookies: string): Theme | null {
  const match = cookies.match(/(?:^|;\s*)ci-theme=([^;]*)/);
  return parseTheme(match?.[1]);
}

export function isDark(theme: Theme, systemDark: boolean): boolean {
  return theme === "dark" || (theme === "system" && systemDark);
}

export function themeCookie(theme: Theme, hostname: string): string {
  const shared = hostname === "clipinsights.org" || hostname.endsWith(".clipinsights.org");
  return `${THEME_KEY}=${theme}; path=/; max-age=31536000; SameSite=Lax${shared ? "; domain=.clipinsights.org" : ""}`;
}

// Runs in <head> before first paint, so it cannot import anything. It mirrors
// themeFromCookie and isDark; lib/theme.test.ts runs it to keep them in step.
export const THEME_SCRIPT = `(function(){var t=null,ok=/^(system|light|dark)$/;try{var m=document.cookie.match(/(?:^|;\\s*)ci-theme=([^;]*)/);if(m&&ok.test(m[1]))t=m[1]}catch(e){}if(!t)try{var s=localStorage.getItem("ci-theme");if(s&&ok.test(s))t=s}catch(e){}var d=t==="dark";if(t!=="light"&&t!=="dark")try{d=matchMedia("${DARK_QUERY}").matches}catch(e){}document.documentElement.classList.toggle("dark",d)})()`;

// Used when neither the cookie nor localStorage can be written (blocked storage),
// so the choice still holds for this visit.
let sessionTheme: Theme | null = null;

export function readTheme(): Theme {
  if (sessionTheme) return sessionTheme;
  try {
    const fromCookie = themeFromCookie(document.cookie);
    if (fromCookie) return fromCookie;
  } catch {}
  try {
    return parseTheme(localStorage.getItem(THEME_KEY)) ?? "system";
  } catch {
    return "system";
  }
}

export function applyTheme(): void {
  document.documentElement.classList.toggle("dark", isDark(readTheme(), matchMedia(DARK_QUERY).matches));
}

export function setTheme(theme: Theme): void {
  let saved = false;
  try {
    document.cookie = themeCookie(theme, location.hostname);
    saved = themeFromCookie(document.cookie) === theme;
  } catch {}
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}
  sessionTheme = saved ? null : theme;
  applyTheme();
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Calls `onChange` when the preference may have changed, and keeps <html> in step. */
export function subscribeToTheme(onChange: () => void): () => void {
  const media = matchMedia(DARK_QUERY);
  // Also on focus: the web app may have changed the shared cookie in another tab.
  const update = () => {
    applyTheme();
    onChange();
  };
  media.addEventListener("change", update);
  window.addEventListener(CHANGE_EVENT, update);
  window.addEventListener("focus", update);
  return () => {
    media.removeEventListener("change", update);
    window.removeEventListener(CHANGE_EVENT, update);
    window.removeEventListener("focus", update);
  };
}
