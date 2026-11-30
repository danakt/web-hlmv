import * as React from 'react';

type Props = {
  backgroundColor: string;
  color: string;
};

/** Applies the app-wide colors used by global.css */
export const GlobalStyles = (props: Props) => {
  React.useLayoutEffect(() => {
    const { style } = document.documentElement;
    style.setProperty('--app-background', props.backgroundColor);
    style.setProperty('--app-color', props.color);
  }, [props.backgroundColor, props.color]);

  return null;
};
