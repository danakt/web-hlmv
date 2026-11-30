import * as React from 'react';
import styles from './controls.module.css';

type Props = {
  label: string;
  children: React.ReactNode;
};

export const Field = (props: Props) => (
  <label className={styles.field}>
    <span className={styles.fieldLabel} title={props.label}>
      {props.label}
    </span>
    <span className={styles.fieldControl}>{props.children}</span>
  </label>
);
