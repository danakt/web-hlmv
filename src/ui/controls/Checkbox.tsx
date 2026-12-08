import * as React from 'react';
import * as RadixCheckbox from '@radix-ui/react-checkbox';
import styles from './controls.module.css';

type Props = {
  label: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export const Checkbox = (props: Props) => (
  <label className={styles.checkboxRow}>
    <RadixCheckbox.Root
      className={styles.checkbox}
      checked={props.checked}
      onCheckedChange={checked => props.onChange(checked === true)}
    >
      <RadixCheckbox.Indicator className={styles.checkboxIndicator}>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 6.5l2.5 2.5 4.5-5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </RadixCheckbox.Indicator>
    </RadixCheckbox.Root>
    {props.label}
  </label>
);
