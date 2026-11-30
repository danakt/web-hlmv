import * as React from 'react';
import styles from './dat.module.css';
import { DatItem } from './DatItem';
import { DatLabelText } from './DatLabelText';

type Props = {
  label: React.ReactNode;
  items: string[];
  activeItemIndex: number;
  onChange: (selectedIndex: number) => void;
};

export const DatSelect = (props: Props) => (
  <DatItem className={styles.selectItem}>
    <DatLabelText>{props.label}</DatLabelText>

    <select
      value={props.activeItemIndex}
      style={{ width: '60%' }}
      onChange={event => props.onChange(parseInt(event.target.value))}
      onFocus={e => e.target.blur()}
    >
      {props.items.map((item, i) => (
        <option key={i} value={i}>
          {item}
        </option>
      ))}
    </select>
  </DatItem>
);
