import * as React from 'react';
import styles from './tabs.module.css';
import controlStyles from '../controls/controls.module.css';
import { DEFAULT_WEAPON_FOV, MAX_WEAPON_FOV, MIN_WEAPON_FOV } from '../../lib/weaponFrame';
import type { WeaponSettings } from '../useWeaponSettings';
import { Checkbox } from '../controls/Checkbox';
import { Field } from '../controls/Field';
import { NumberField } from '../controls/NumberField';

type Props = {
  settings: WeaponSettings;
  onChange: (patch: Partial<WeaponSettings>) => void;
};

export const WeaponTab = ({ settings, onChange }: Props) => (
  <div className={styles.tab}>
    <section className={styles.section}>
      <h2 className={styles.heading}>View</h2>

      <Field label="FOV">
        <NumberField
          label="FOV"
          value={settings.fov}
          min={MIN_WEAPON_FOV}
          max={MAX_WEAPON_FOV}
          onChange={fov => onChange({ fov })}
        />
      </Field>

      {settings.fov !== DEFAULT_WEAPON_FOV && (
        <button type="button" className={controlStyles.button} onClick={() => onChange({ fov: DEFAULT_WEAPON_FOV })}>
          Reset FOV
        </button>
      )}
    </section>

    <section className={styles.section}>
      <h2 className={styles.heading}>Overlay</h2>
      <Checkbox
        label="Crosshair"
        checked={settings.showCrosshair}
        onChange={showCrosshair => onChange({ showCrosshair })}
      />
      <Checkbox
        label="Guidelines"
        checked={settings.showGuidelines}
        onChange={showGuidelines => onChange({ showGuidelines })}
      />
    </section>

    <section className={styles.section}>
      <h2 className={styles.heading}>Model</h2>
      <Checkbox
        label="Mirror (left hand)"
        checked={settings.isMirrored}
        onChange={isMirrored => onChange({ isMirrored })}
      />
    </section>
  </div>
);
