import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/svelte';
import { afterEach } from 'vitest';

afterEach(() => {
	cleanup();
});

// Minimal ResizeObserver stub so LayerCake + Svelte components don't crash in Vitest.
class ResizeObserverMock {
	callback: ResizeObserverCallback;
	constructor(callback: ResizeObserverCallback) {
		this.callback = callback;
	}
	observe() {}
	unobserve() {}
	disconnect() {}
}

Object.defineProperty(globalThis, 'ResizeObserver', {
	writable: true,
	value: ResizeObserverMock
});

// LayerCake expects non-zero container measurements. Provide a realistic default box.
const defaultBoundingRect: DOMRect = {
	width: 400,
	height: 250,
	top: 0,
	left: 0,
	bottom: 250,
	right: 400,
	x: 0,
	y: 0,
	toJSON() {
		return {};
	}
};

function mockBoundingRect() {
	return defaultBoundingRect;
}

// Force every element measurement call to use the mock rectangle.
Object.defineProperty(Element.prototype, 'getBoundingClientRect', {
	writable: true,
	value: mockBoundingRect
});

// Provide matching client/offset measurements so layout math stays consistent.
Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
	configurable: true,
	get() {
		return defaultBoundingRect.width;
	}
});

Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
	configurable: true,
	get() {
		return defaultBoundingRect.height;
	}
});

Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
	configurable: true,
	get() {
		return defaultBoundingRect.width;
	}
});

Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
	configurable: true,
	get() {
		return defaultBoundingRect.height;
	}
});

if (typeof window !== 'undefined') {
	window.matchMedia =
		window.matchMedia ||
		((query: string): MediaQueryList => {
			const matches = false;
			return {
				matches,
				media: query,
				onchange: null,
				addEventListener: () => {},
				removeEventListener: () => {},
				addListener: () => {},
				removeListener: () => {},
				dispatchEvent: () => false
			};
		});
}
