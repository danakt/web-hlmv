import * as React from 'react';
import { LoadingScreen } from './LoadingScreen';

type Props = {
  /** The model being shown; another buffer clears the error */
  buffer: ArrayBuffer;
  children: React.ReactNode;
};

type State = { buffer?: ArrayBuffer; hasError: boolean };

/**
 * Shows a message instead of crashing the app when a model can't be opened
 */
export class ModelErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    return props.buffer === state.buffer ? null : { buffer: props.buffer, hasError: false };
  }

  static getDerivedStateFromError(): Partial<State> {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Could not open the model', error);
  }

  render() {
    if (this.state.hasError) {
      return <LoadingScreen>Could not open this model. The file may be damaged or unsupported.</LoadingScreen>;
    }

    return this.props.children;
  }
}
