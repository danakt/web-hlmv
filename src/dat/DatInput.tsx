import * as React from 'react';
import styles from './dat.module.css';
import { cx } from '../ui/cx';

export const DatInput = ({ className, ...props }: React.ComponentProps<'input'>) => (
  <input className={cx(styles.input, className)} {...props} />
);
