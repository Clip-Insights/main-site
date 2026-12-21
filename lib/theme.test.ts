import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import vm from "node:vm";
import { isDark, parseTheme, readTheme, setTheme, subscribeToTheme, themeCookie, themeFromCookie, THEME_SCRIPT } from "./theme.ts";

describe("theme preference", () => {
  it("accepts only the three known values", () => {
    for (const value of ["system", "light", "dark"]) assert.equal(parseTheme(value), value);
    for (const value of ["", "Dark", "sepia", null, undefined]) assert.equal(parseTheme(value), null);
  });

  it("reads ci-theme from a cookie string", () => {
    assert.equal(themeFromCookie("ci-theme=dark"), "dark");
    assert.equal(themeFromCookie("a=1; ci-theme=light; b=2"), "light");
    assert.equal(themeFromCookie("not-ci-theme=dark"), null);
    assert.equal(themeFromCookie("ci-theme=nonsense"), null);
    assert.equal(themeFromCookie(""), null);
  });

  it("follows the system only for the system preference", () => {
    assert.equal(isDark("system", true), true);
    assert.equal(isDark("system", false), false);
    assert.equal(isDark("light", true), false);
    assert.equal(isDark("dark", false), true);
  });

  it("shares the cookie across clipinsights.org and nowhere else", () => {
    const base = "ci-theme=dark; path=/; max-age=31536000; SameSite=Lax";
    for (const host of ["clipinsights.org", "app.clipinsights.org", "www.clipinsights.org"]) {
      assert.equal(themeCookie("dark", host), `${base}; domain=.clipinsights.org`);
    }
    for (const host of ["localhost", "preview.vercel.app", "evilclipinsights.org", "clipinsights.org.example"]) {
      assert.equal(themeCookie("dark", host), base);
    }
  });
});

describe("no-flash script", () => {
  const run = (cookie: string, stored: string | null | Error, systemDark: boolean) => {
    let dark: boolean | undefined;
    vm.runInNewContext(THEME_SCRIPT, {
      document: { cookie, documentElement: { classList: { toggle: (_: string, on: boolean) => { dark = on; } } } },
      localStorage: { getItem: () => { if (stored instanceof Error) throw stored; return stored; } },
      matchMedia: () => ({ matches: systemDark }),
    });
    return dark;
  };

  it("matches the module for every cookie and system combination", () => {
    for (const theme of ["system", "light", "dark"] as const) {
      for (const systemDark of [false, true]) {
        assert.equal(run(`x=1; ci-theme=${theme}`, null, systemDark), isDark(theme, systemDark));
      }
    }
  });

  it("prefers the cookie, then localStorage, then the system", () => {
    assert.equal(run("ci-theme=light", "dark", true), false);
    assert.equal(run("", "dark", false), true);
    assert.equal(run("ci-theme=junk", "light", true), false);
    assert.equal(run("", null, true), true);
    assert.equal(run("", new Error("blocked"), true), true);
  });
});

describe("theme in the browser", () => {
  const install = ({ cookieWorks = true, systemDark = false } = {}) => {
    const state = { cookie: "", stored: new Map<string, string>(), dark: false, systemDark };
    const media = Object.assign(new EventTarget(), {});
    Object.defineProperty(media, "matches", { get: () => state.systemDark });
    Object.assign(globalThis, {
      window: new EventTarget(),
      location: { hostname: "localhost" },
      matchMedia: () => media,
      localStorage: {
        getItem: (key: string) => state.stored.get(key) ?? null,
        setItem: (key: string, value: string) => { state.stored.set(key, value); },
      },
      document: {
        get cookie() { return state.cookie; },
        set cookie(value: string) { if (cookieWorks) state.cookie = value.split(";")[0]; },
        documentElement: { classList: { toggle: (_: string, on: boolean) => { state.dark = on; } } },
      },
    });
    return { state, media };
  };

  afterEach(() => {
    for (const key of ["window", "location", "matchMedia", "localStorage", "document"]) Reflect.deleteProperty(globalThis, key);
  });

  it("saves a choice to the cookie and localStorage and applies it", () => {
    const { state } = install();
    setTheme("dark");
    assert.equal(state.cookie, "ci-theme=dark");
    assert.equal(state.stored.get("ci-theme"), "dark");
    assert.equal(state.dark, true);
    assert.equal(readTheme(), "dark");
  });

  it("follows the system live while set to system", () => {
    const { state, media } = install();
    let calls = 0;
    const stop = subscribeToTheme(() => { calls += 1; });
    setTheme("system");
    state.systemDark = true;
    media.dispatchEvent(new Event("change"));
    assert.equal(state.dark, true);
    setTheme("light");
    media.dispatchEvent(new Event("change"));
    assert.equal(state.dark, false);
    stop();
    const before = calls;
    media.dispatchEvent(new Event("change"));
    assert.equal(calls, before);
  });

  it("keeps the choice for the visit when the cookie cannot be written", () => {
    const { state } = install({ cookieWorks: false });
    state.cookie = "ci-theme=light";
    setTheme("dark");
    assert.equal(readTheme(), "dark");
    assert.equal(state.dark, true);
  });
});
