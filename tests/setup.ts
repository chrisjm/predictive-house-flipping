import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/svelte';
import { afterEach } from 'vitest';

afterEach(() => {
	cleanup();
});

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

Object.defineProperty(HTMLElement.prototype, 'getBoundingClientRect', {
	writable: true,
	value() {
		return defaultBoundingRect;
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
