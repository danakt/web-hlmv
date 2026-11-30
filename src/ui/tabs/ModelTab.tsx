import * as React from 'react';
import styles from './tabs.module.css';
import type { ModelControls } from '../useModelControls';
import { getModelSummary } from '../../lib/modelSummary';
import { Field } from '../controls/Field';
import { Select } from '../controls/Select';

export const ModelTab = ({ modelData, state, actions }: ModelControls) => (
  <div className={styles.tab}>
    <section className={styles.section}>
      <h2 className={styles.heading}>Body parts</h2>

      {modelData.bodyParts.map((bodyPart, bodyPartIndex) => (
        <Field key={bodyPartIndex} label={bodyPart.name}>
          <Select
            label={bodyPart.name}
            value={state.showedSubModels[bodyPartIndex]}
            items={modelData.subModels[bodyPartIndex].map(subModel => subModel.name)}
            disabled={modelData.subModels[bodyPartIndex].length < 2}
            onChange={subModelIndex => actions.showSubModel(bodyPartIndex, subModelIndex)}
          />
        </Field>
      ))}
    </section>

    <section className={styles.section}>
      <h2 className={styles.heading}>Summary</h2>

      <dl className={styles.stats}>
        {getModelSummary(modelData).map(({ label, value }) => (
          <React.Fragment key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </React.Fragment>
        ))}
      </dl>
    </section>
  </div>
);
