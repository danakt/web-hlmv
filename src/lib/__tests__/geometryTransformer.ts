import * as path from 'path';
import * as fs from 'fs';
import { parseModel } from '../modelDataParser';
import { calcBoneQuaternion, calcRotations, getAnimationOffset } from '../geometryTransformer';

const leetPath = path.resolve(__dirname, '../../__mock__/leet.mdl');
const leetBuffer = fs.readFileSync(leetPath).buffer as ArrayBuffer;
const leetModelData = parseModel(leetBuffer);

[
  [0, 0, 0],
  [15, 2, 23],
  [6, 55, 10]
].forEach(([boneIndex, sequenceIndex, frame]) => {
  test(`should calculate valid quaternion of bone #${boneIndex} sequence #${sequenceIndex} frame #${frame}`, () => {
    const bone = leetModelData.bones[boneIndex];
    const channelOffsets = leetModelData.animations[sequenceIndex][boneIndex].offset;
    const animationOffset = getAnimationOffset(leetModelData, sequenceIndex, boneIndex);

    expect(
      calcBoneQuaternion(leetModelData.dataView, frame, bone, animationOffset, channelOffsets, 0)
    ).toMatchSnapshot();
  });
});

[
  [0, 0],
  [2, 23],
  [55, 10]
].forEach(([sequenceIndex, frame]) => {
  test(`should calculate rotations of a #${sequenceIndex} sequence of #${frame} frame`, () => {
    expect(calcRotations(leetModelData, sequenceIndex, frame)).toMatchSnapshot();
  });
});
