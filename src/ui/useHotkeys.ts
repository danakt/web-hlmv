import * as React from 'react';

type Handlers = {
  space: () => void;
  left: () => void;
  right: () => void;
  prevFile: () => void;
  nextFile: () => void;
};

type KeyEventLike = Pick<KeyboardEvent, 'key' | 'altKey' | 'ctrlKey' | 'metaKey' | 'defaultPrevented'> & {
  target: { closest?: (selector: string) => unknown } | null;
};

const KEYS: Record<string, keyof Handlers> = {
  ' ': 'space',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'prevFile',
  ArrowDown: 'nextFile',
  PageUp: 'prevFile',
  PageDown: 'nextFile'
};

const OWNS_ALL_KEYS = 'input, textarea, select, [contenteditable], [role="tab"], [role="combobox"], [role="listbox"]';

/**
 * Returns the action of a key press, unless the focused element uses that key itself
 */
export const getHotkey = (event: KeyEventLike): keyof Handlers | undefined => {
  const hotkey = KEYS[event.key];
  const closest = (selector: string) => Boolean(event.target?.closest?.(selector));

  if (!hotkey || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || closest(OWNS_ALL_KEYS)) {
    return undefined;
  }

  if (hotkey === 'space' ? closest('button') : closest('[role="slider"]')) {
    return undefined;
  }

  return hotkey;
};

/** Each caller handles only the keys it passes handlers for */
export const useHotkeys = (handlers: Partial<Handlers>) => {
  const handlersRef = React.useRef(handlers);
  handlersRef.current = handlers;

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const hotkey = getHotkey(event as KeyEventLike);
      const handler = hotkey && handlersRef.current[hotkey];

      if (handler) {
        event.preventDefault();
        handler();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
};
