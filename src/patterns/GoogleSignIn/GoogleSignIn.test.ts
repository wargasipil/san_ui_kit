import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GOOGLE_SCRIPT_URL, googleButtonWidth, loadGoogleIdentity } from './google';

// The GIS loader in Node, with a tiny fake document: it adds Google's script
// once, resolves with google.accounts.id, and gives up (so the button hides)
// when the script fails or hangs.

interface FakeScript {
  src: string;
  async: boolean;
  onload: null | (() => void);
  onerror: null | (() => void);
  removed: boolean;
  remove(): void;
}

let scripts: FakeScript[];
const g = globalThis as unknown as { window?: unknown; document?: unknown };

beforeEach(() => {
  scripts = [];
  g.window = {};
  g.document = {
    createElement: () => {
      const s: FakeScript = {
        src: '',
        async: false,
        onload: null,
        onerror: null,
        removed: false,
        remove: () => {
          s.removed = true;
        },
      };
      return s;
    },
    head: { appendChild: (s: FakeScript) => scripts.push(s) },
  };
});

afterEach(() => {
  vi.useRealTimers();
  delete g.window;
  delete g.document;
});

const fakeId = { initialize() {}, renderButton() {}, prompt() {} };

describe('loadGoogleIdentity', () => {
  it('adds the script once per URL and resolves with google.accounts.id', async () => {
    const src = 'https://stub.test/gsi-once';
    const a = loadGoogleIdentity(src);
    const b = loadGoogleIdentity(src);
    expect(a).toBe(b);
    expect(scripts).toHaveLength(1);
    expect(scripts[0]).toMatchObject({ src, async: true });
    (g.window as { google: unknown }).google = { accounts: { id: fakeId } };
    scripts[0].onload?.();
    await expect(a).resolves.toBe(fakeId);
  });

  it('uses the default script that already ran without adding another', async () => {
    (g.window as { google: unknown }).google = { accounts: { id: fakeId } };
    await expect(loadGoogleIdentity()).resolves.toBe(fakeId);
    expect(scripts).toHaveLength(0);
  });

  it('rejects when the script fails, removes it, and tries again on the next call', async () => {
    const src = 'https://stub.test/gsi-fail';
    const first = loadGoogleIdentity(src);
    scripts[0].onerror?.();
    await expect(first).rejects.toThrow('did not load');
    expect(scripts[0].removed).toBe(true);
    void loadGoogleIdentity(src).catch(() => {});
    expect(scripts).toHaveLength(2);
  });

  it('rejects a script that hangs (blocked by an in-app browser) after the timeout', async () => {
    vi.useFakeTimers();
    const load = loadGoogleIdentity('https://stub.test/gsi-hang', 5000);
    const settled = expect(load).rejects.toThrow('in time');
    vi.advanceTimersByTime(5000);
    await settled;
  });

  it('rejects a script that loads without google.accounts.id', async () => {
    const load = loadGoogleIdentity('https://stub.test/gsi-empty');
    scripts[0].onload?.();
    await expect(load).rejects.toThrow('without google.accounts.id');
  });

  it('points at Google Identity Services by default', () => {
    expect(GOOGLE_SCRIPT_URL).toBe('https://accounts.google.com/gsi/client');
  });
});

describe('googleButtonWidth', () => {
  it.each([
    [360, 360],
    [120, 200],
    [520, 400],
    [0, 400],
    [333.6, 334],
  ])('%d px available -> %d', (available, width) => {
    expect(googleButtonWidth(available)).toBe(width);
  });
});
