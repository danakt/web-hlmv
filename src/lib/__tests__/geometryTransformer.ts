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

describe('first-person knife', () => {
  const knifePath = path.resolve(__dirname, '../../__mock__/v_knife.mdl');
  const knifeModelData = parseModel(fs.readFileSync(knifePath).buffer as ArrayBuffer);
  // The blade mesh is skinned to Bone25, a descendant of the right hand
  const bladeBone = knifeModelData.bones.findIndex(bone => bone.name === 'Bone25');
  const handBone = knifeModelData.bones.findIndex(bone => bone.name === 'Bone_Righthand');

  // Without position channels the blade stays at its reference offset, 18 units away from the palm
  test.each(knifeModelData.sequences.map((sequence, index) => [sequence.label, index]))(
    'should keep the blade in the right hand during "%s"',
    (_, sequenceIndex) => {
      for (let frame = 0; frame < knifeModelData.sequences[sequenceIndex].numFrames; frame++) {
        const transforms = calcRotations(knifeModelData, sequenceIndex, frame);
        const [blade, hand] = [transforms[bladeBone], transforms[handBone]];
        const distance = Math.hypot(blade[12] - hand[12], blade[13] - hand[13], blade[14] - hand[14]);

        expect(distance).toBeLessThan(5);
      }
    }
  );
});
