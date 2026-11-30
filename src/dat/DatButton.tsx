import * as React from 'react';
import styles from './dat.module.css';
import { DatItem } from './DatItem';

type Props = {
  onClick?: () => void;
  children?: React.ReactNode;
};

export const DatButton = (props: Props) => (
  <DatItem className={styles.buttonItem} onClick={props.onClick}>
    {props.children}
  </DatItem>
);
