import { afterEach, expect as bunExpect, mock } from 'bun:test';
import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';
import { toHaveNoViolations } from 'jest-axe';
import createDOMPurify from 'dompurify';

// Use Happy DOM's window for DOMPurify in Bun tests (avoids jsdom@31 + Bun undici shim error)
const domPurify = createDOMPurify(globalThis.window);
mock.module('isomorphic-dompurify', () => ({
  default: domPurify,
  ...domPurify
}));

// Extend Bun's expect with jest-dom and jest-axe matchers
bunExpect.extend({
  ...(matchers as any),
  ...(toHaveNoViolations as any)
});

// cleans up `render` after each test
afterEach(() => {
  cleanup();
});
