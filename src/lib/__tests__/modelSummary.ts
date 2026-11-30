import * as path from 'path';
import * as fs from 'fs';
import { parseModel } from '../modelDataParser';
import { getModelSummary } from '../modelSummary';

const knifePath = path.resolve(__dirname, '../../__mock__/v_knife.mdl');
const knife = parseModel(fs.readFileSync(knifePath).buffer as ArrayBuffer);

test('lists header counts in HLMV order', () => {
  expect(getModelSummary(knife).map(item => item.label)).toEqual([
    'Bones',
    'Bone controllers',
    'Hit boxes',
    'Sequences',
    'Sequence groups',
    'Textures',
    'Skin families',
    'Body parts',
    'Attachments',
    'Transitions'
  ]);
  expect(getModelSummary(knife).find(item => item.label === 'Bones')!.value).toBe(knife.header.numBones);
});
