import * as React from 'react';
import styles from './dat.module.css';
import { DatItem } from './DatItem';
import { DatLabelText } from './DatLabelText';
import { DatInput } from './DatInput';

type Props = {
  value: number;
  label: React.ReactNode;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  onChange?: (value: number) => void;
  onChangeStart?: (value: number) => void;
  onChangeComplete?: (value: number) => void;
};

export const DatRange = (props: Props) => (
  <DatItem className={styles.numberItem}>
    <DatLabelText>{props.label}</DatLabelText>

    <input
      className={styles.range}
      type="range"
      min={props.min}
      max={props.max}
      value={props.value}
      onChange={event => props.onChange && props.onChange(Number(event.target.value))}
      step={props.step}
      onMouseDown={event => props.onChangeStart && props.onChangeStart(Number((event.target as any).value))}
      onMouseUp={event => props.onChangeComplete && props.onChangeComplete(Number((event.target as any).value))}
    />

    <DatInput
      className={styles.rangeNumberInput}
      type="number"
      inputMode="numeric"
      value={props.value}
      onChange={event => typeof props.onChange === 'function' && props.onChange(Number(event.target.value))}
      disabled={props.disabled}
    />
  </DatItem>
);
