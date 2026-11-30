import * as React from 'react';
import * as RadixSelect from '@radix-ui/react-select';
import styles from './controls.module.css';
import { cx } from '../cx';

type Props = {
  value: number;
  items: string[];
  onChange: (index: number) => void;
  label: string;
  disabled?: boolean;
  className?: string;
};

export const Select = (props: Props) => (
  <RadixSelect.Root
    value={String(props.value)}
    onValueChange={value => props.onChange(Number(value))}
    disabled={props.disabled}
  >
    <RadixSelect.Trigger className={cx(styles.selectTrigger, props.className)} aria-label={props.label}>
      <span className={styles.selectValue}>
        <RadixSelect.Value />
      </span>
      <RadixSelect.Icon className={styles.selectIcon}>▾</RadixSelect.Icon>
    </RadixSelect.Trigger>

    <RadixSelect.Portal>
      <RadixSelect.Content className={styles.selectContent} position="popper" sideOffset={4}>
        <RadixSelect.Viewport className={styles.selectViewport}>
          {props.items.map((item, index) => (
            <RadixSelect.Item key={index} value={String(index)} className={styles.selectItem}>
              <RadixSelect.ItemText>{item}</RadixSelect.ItemText>
            </RadixSelect.Item>
          ))}
        </RadixSelect.Viewport>
      </RadixSelect.Content>
    </RadixSelect.Portal>
  </RadixSelect.Root>
);
