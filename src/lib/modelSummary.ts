import type { ModelData } from './modelDataParser';

/**
 * Returns the model's element counts, in the order HLMV lists them
 */
export const getModelSummary = ({ header }: ModelData): Array<{ label: string; value: number }> => [
  { label: 'Bones', value: header.numBones },
  { label: 'Bone controllers', value: header.numBoneControllers },
  { label: 'Hit boxes', value: header.numHitboxes },
  { label: 'Sequences', value: header.numSeq },
  { label: 'Sequence groups', value: header.numSeqGroups },
  { label: 'Textures', value: header.numTextures },
  { label: 'Skin families', value: header.numSkinFamilies },
  { label: 'Body parts', value: header.numBodyParts },
  { label: 'Attachments', value: header.numAttachments },
  { label: 'Transitions', value: header.numTransitions }
];
