import * as React from 'react';
import styles from './controls.module.css';

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

/**
 * A number input that only reports a value on Enter or blur, so half-typed text never reaches the scene
 */
export const NumberField = (props: Props) => {
  const [text, setText] = React.useState(String(props.value));

  React.useEffect(() => setText(String(props.value)), [props.value]);

  const commit = () => {
    const value = Number(text);

    if (text.trim() === '' || !Number.isFinite(value)) {
      setText(String(props.value));
      return;
    }

    const clamped = Math.min(Math.max(value, props.min), props.max);
    setText(String(clamped));
    props.onChange(clamped);
  };

  return (
    <input
      className={styles.numberInput}
      type="text"
      inputMode="decimal"
      aria-label={props.label}
      value={text}
      onChange={event => setText(event.target.value)}
      onBlur={commit}
      onKeyDown={event => {
        if (event.key === 'Enter') {
          commit();
        } else if (event.key === 'Escape') {
          setText(String(props.value));
        }
      }}
    />
  );
};
