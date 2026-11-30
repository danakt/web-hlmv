import * as React from 'react';
import { INITIAL_UI_BACKGROUND } from '../const/constants';
import type { ModelControls } from './useModelControls';
import { DatWrapper } from '../dat/DatWrapper';
import { DatFolder } from '../dat/DatFolder';
import { DatButton } from '../dat/DatButton';
import { DatSelect } from '../dat/DatSelect';
import { DatColor } from '../dat/DatColor';
import { DatFile } from '../dat/DatFile';

type Props = {
  backgroundColor: string;
  controls?: ModelControls;
  onBackgroundColorUpdate: (color: string) => void;
  onModelLoad: (file: File) => void;
};

/**
 * Component with form of controlling model behavior
 */
export const Controller = (props: Props) => {
  const { backgroundColor, controls } = props;

  return (
    <DatWrapper>
      <DatFile
        label={controls ? controls.modelData.header.name : 'Select a file'}
        onChange={file => props.onModelLoad(file)}
      />

      <DatColor label="Background" value={backgroundColor} onChange={color => props.onBackgroundColorUpdate(color)} />
      {backgroundColor !== INITIAL_UI_BACKGROUND && (
        <DatButton onClick={() => props.onBackgroundColorUpdate(INITIAL_UI_BACKGROUND)}>
          Set default background color
        </DatButton>
      )}

      {controls && (
        <DatFolder title="Body parts">
          {controls.modelData.bodyParts.map((bodyPart, bodyPartIndex) => (
            <DatSelect
              key={bodyPartIndex}
              label={bodyPart.name}
              activeItemIndex={controls.state.showedSubModels[bodyPartIndex]}
              items={controls.modelData.subModels[bodyPartIndex].map(subModel => subModel.name)}
              onChange={subModelIndex => controls.actions.showSubModel(bodyPartIndex, subModelIndex)}
            />
          ))}
        </DatFolder>
      )}
    </DatWrapper>
  );
};
