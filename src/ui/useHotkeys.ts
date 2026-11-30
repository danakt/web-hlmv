import * as React from 'react';

type Handlers = {
  space: () => void;
  left: () => void;
  right: () => void;
};

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.matches('input, textarea, select, [contenteditable]') || target.closest('[role="listbox"]') !== null);

export const useHotkeys = (handlers: Handlers) => {
  const handlersRef = React.useRef(handlers);
  handlersRef.current = handlers;

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || isTyping(event.target)) {
        return;
      }

      const handler = { ' ': 'space', ArrowLeft: 'left', ArrowRight: 'right' }[event.key] as keyof Handlers | undefined;

      // Arrow keys belong to a focused slider or tab list
      if (
        !handler ||
        (handler !== 'space' && (event.target as HTMLElement).closest?.('[role="slider"], [role="tablist"]'))
      ) {
        return;
      }

      event.preventDefault();
      handlersRef.current[handler]();
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
};
