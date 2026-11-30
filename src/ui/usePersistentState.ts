import * as React from 'react';

/**
 * State that is kept in `localStorage` between visits
 */
export const usePersistentState = <T extends string | boolean>(key: string, initial: T): [T, (value: T) => void] => {
  const [value, setValue] = React.useState<T>(() => {
    const stored = localStorage.getItem(key);

    if (stored === null) {
      return initial;
    }

    return (typeof initial === 'boolean' ? stored === 'true' : stored) as T;
  });

  React.useEffect(() => {
    localStorage.setItem(key, String(value));
  }, [key, value]);

  return [value, setValue];
};
