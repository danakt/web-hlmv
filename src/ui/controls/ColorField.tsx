import * as React from 'react';
import * as Popover from '@radix-ui/react-popover';
import { HexColorInput, HexColorPicker } from 'react-colorful';
import styles from './controls.module.css';

type Props = {
  label: string;
  value: string;
  onChange: (color: string) => void;
};

export const ColorField = (props: Props) => (
  <Popover.Root>
    <Popover.Trigger className={styles.colorTrigger} aria-label={props.label}>
      <span className={styles.colorSwatch} style={{ backgroundColor: props.value }} />
      {props.value}
    </Popover.Trigger>

    <Popover.Portal>
      <Popover.Content className={styles.colorPopover} side="bottom" align="end" sideOffset={4}>
        <HexColorPicker color={props.value} onChange={props.onChange} />
        <HexColorInput
          className={styles.colorHexInput}
          prefixed
          color={props.value}
          onChange={props.onChange}
          aria-label="Hex color"
        />
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>
);
