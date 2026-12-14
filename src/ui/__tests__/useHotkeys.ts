import { getHotkey } from '../useHotkeys';

// A stand-in for a DOM element: `closest` matches when the selector names one of its own or its ancestors' kinds
const target = (...kinds: string[]) => ({
  closest: (selector: string) => (selector.split(',').some(part => kinds.includes(part.trim())) ? {} : null)
});

const keyDown = (key: string, targetElement: ReturnType<typeof target> | null, defaultPrevented = false) => ({
  key,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  defaultPrevented,
  target: targetElement
});

test('maps Space and arrows on the page to playback', () => {
  expect(getHotkey(keyDown(' ', target('div')))).toBe('space');
  expect(getHotkey(keyDown('ArrowLeft', target('div')))).toBe('left');
  expect(getHotkey(keyDown('ArrowRight', null))).toBe('right');
});

test('leaves keys that a widget already handled', () => {
  expect(getHotkey(keyDown(' ', target('div'), true))).toBeUndefined();
});

test.each(['input', '[role="tab"]', '[role="combobox"]', '[role="listbox"]'])(
  'leaves all keys pressed on %s to it',
  kind => {
    expect(getHotkey(keyDown(' ', target(kind)))).toBeUndefined();
    expect(getHotkey(keyDown('ArrowRight', target(kind)))).toBeUndefined();
  }
);

// A clicked step button keeps focus, and its arrows should still step
test('leaves Space on a button to the button but keeps the arrows', () => {
  expect(getHotkey(keyDown(' ', target('button')))).toBeUndefined();
  expect(getHotkey(keyDown('ArrowRight', target('button')))).toBe('right');
});

test('leaves the arrows on a slider to the slider but keeps Space', () => {
  expect(getHotkey(keyDown(' ', target('[role="slider"]')))).toBe('space');
  expect(getHotkey(keyDown('ArrowLeft', target('[role="slider"]')))).toBeUndefined();
});

test('maps the up and down arrows, PageUp and PageDown to switching files', () => {
  expect(getHotkey(keyDown('ArrowUp', target('div')))).toBe('prevFile');
  expect(getHotkey(keyDown('ArrowDown', null))).toBe('nextFile');
  expect(getHotkey(keyDown('ArrowDown', target('[role="slider"]')))).toBeUndefined();
  expect(getHotkey(keyDown('PageUp', target('div')))).toBe('prevFile');
  expect(getHotkey(keyDown('PageDown', target('button')))).toBe('nextFile');
  expect(getHotkey(keyDown('PageDown', target('[role="slider"]')))).toBeUndefined();
  expect(getHotkey(keyDown('PageDown', target('[role="combobox"]')))).toBeUndefined();
});
