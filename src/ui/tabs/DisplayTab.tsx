import * as React from 'react';
import styles from './tabs.module.css';
import controlStyles from '../controls/controls.module.css';
import { INITIAL_UI_BACKGROUND } from '../../const/constants';
import { ColorField } from '../controls/ColorField';
import { Field } from '../controls/Field';

type Props = {
  backgroundColor: string;
  onBackgroundColorUpdate: (color: string) => void;
};

export const DisplayTab = (props: Props) => (
  <div className={styles.tab}>
    <section className={styles.section}>
      <h2 className={styles.heading}>Scene</h2>

      <Field label="Background">
        <ColorField label="Background" value={props.backgroundColor} onChange={props.onBackgroundColorUpdate} />
      </Field>

      {props.backgroundColor !== INITIAL_UI_BACKGROUND && (
        <button
          type="button"
          className={controlStyles.button}
          onClick={() => props.onBackgroundColorUpdate(INITIAL_UI_BACKGROUND)}
        >
          Reset background
        </button>
      )}
    </section>
  </div>
);
