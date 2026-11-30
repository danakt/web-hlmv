import * as React from 'react';
import styles from './dat.module.css';
import { cx } from '../ui/cx';

export const DatWrapper = ({ className, ...props }: React.ComponentProps<'div'>) => (
  <div className={cx(styles.wrapper, className)} {...props} />
);
