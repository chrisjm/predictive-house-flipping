import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const loadThemeStore = async () => {
  return await import('./themeStore.svelte');
};

describe('theme store', () => {
  afterEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    vi.doUnmock('$app/environment');
  });

  it('defaults to light when not in browser', async () => {
    vi.doMock('$app/environment', () => ({ browser: false }));
    const { theme } = await loadThemeStore();
    expect(theme.value).toBe('light');
  });

  it('reflects matchMedia preference changes', async () => {
    const mediaListeners: Array<() => void> = [];

    type MediaMock = MediaQueryList & { setMatches: (value: boolean) => void };

    const createMediaMock = (initial = true): MediaMock => {
      let current = initial;
      return {
        get matches() {
          return current;
        },
        setMatches(value: boolean) {
          current = value;
        },
        media: '(prefers-color-scheme: dark)',
        onchange: null,
        addEventListener: vi.fn((_, cb) => {
          mediaListeners.push(cb as () => void);
        }),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn()
      } as MediaMock;
    };

    const mediaMock = createMediaMock(true);

    window.matchMedia = vi.fn(() => mediaMock);
    vi.doMock('$app/environment', () => ({ browser: true }));

    const { theme } = await loadThemeStore();
    expect(theme.value).toBe('dark');

    mediaMock.setMatches(false);
    mediaListeners.forEach((cb) => cb());

    expect(theme.value).toBe('light');
  });
});
