import * as React from 'react';
import styles from './dat.module.css';
import { cx } from '../ui/cx';

export const DatItem = ({ className, ...props }: React.ComponentProps<'label'>) => (
  <label className={cx(styles.item, className)} {...props} />
);
