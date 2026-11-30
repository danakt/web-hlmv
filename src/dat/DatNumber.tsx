import * as React from 'react';
import styles from './dat.module.css';
import { DatItem } from './DatItem';
import { DatLabelText } from './DatLabelText';
import { DatInput } from './DatInput';

type Props = {
  onChange?: (value: number) => void;
  value: number;
  label: React.ReactNode;
  disabled?: boolean;
};

export const DatNumber = (props: Props) => (
  <DatItem className={styles.numberItem}>
    <DatLabelText>{props.label}</DatLabelText>

    <DatInput
      className={styles.numberInput}
      type="number"
      inputMode="numeric"
      value={props.value}
      onChange={event => typeof props.onChange === 'function' && props.onChange(Number(event.target.value))}
      disabled={props.disabled}
    />
  </DatItem>
);
