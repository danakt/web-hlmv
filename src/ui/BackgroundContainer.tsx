import * as React from 'react';
import { INITIAL_UI_BACKGROUND } from '../const/constants';
import { usePersistentState } from './usePersistentState';

type Data = {
  backgroundColor: string;
};

type Actions = {
  setBackgroundColor: (color: string) => void;
};

type Props = {
  children: (data: Data, actions: Actions) => React.ReactNode;
};

/**
 * Background color container
 */
export const BackgroundContainer = (props: Props) => {
  const [color, setColor] = usePersistentState<string>('__hlmv_background_color', INITIAL_UI_BACKGROUND);

  return (
    <React.Fragment>{props.children({ backgroundColor: color }, { setBackgroundColor: setColor })}</React.Fragment>
  );
};
