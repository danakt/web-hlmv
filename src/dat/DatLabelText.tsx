import * as React from 'react';
import styles from './dat.module.css';
import { cx } from '../ui/cx';

export const DatLabelText = ({ className, ...props }: React.ComponentProps<'span'>) => (
  <span className={cx(styles.labelText, className)} {...props} />
);
