// Ambiente DOM mínimo (jsdom) para exercitar a implementação real de autenticação.
// Deve ser importado antes de qualquer import de react-dom.

import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
});

const { window } = dom;

const define = (name: string, value: unknown) => {
  Object.defineProperty(globalThis, name, {
    value,
    configurable: true,
    writable: true,
    enumerable: false,
  });
};

define('window', window);
define('document', window.document);
define('location', window.location);
define('history', window.history);
define('Event', window.Event);
define('addEventListener', window.addEventListener.bind(window));
define('removeEventListener', window.removeEventListener.bind(window));
define('dispatchEvent', window.dispatchEvent.bind(window));
define('navigator', window.navigator);
define('HTMLElement', window.HTMLElement);
define('HTMLInputElement', window.HTMLInputElement);
define('Node', window.Node);
define('MutationObserver', window.MutationObserver);
define('getComputedStyle', window.getComputedStyle.bind(window));
define('requestAnimationFrame', (cb: FrameRequestCallback) => setTimeout(() => cb(Date.now()), 0));
define('cancelAnimationFrame', (id: number) => clearTimeout(id));
define('IS_REACT_ACT_ENVIRONMENT', true);

process.on('exit', () => {
  window.close();
});