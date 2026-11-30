import * as React from 'react';
import { clampWeaponFov, DEFAULT_WEAPON_FOV } from '../lib/weaponFrame';
import { usePersistentState } from './usePersistentState';

export type ViewMode = 'orbit' | 'weapon';

export type WeaponSettings = {
  fov: number;
  showCrosshair: boolean;
  showGuidelines: boolean;
  isMirrored: boolean;
};

export const useWeaponSettings = (): [WeaponSettings, (patch: Partial<WeaponSettings>) => void] => {
  const [fov, setFov] = usePersistentState<number>('__hlmv_weapon_fov', DEFAULT_WEAPON_FOV);
  const [showCrosshair, setShowCrosshair] = usePersistentState<boolean>('__hlmv_weapon_crosshair', true);
  const [showGuidelines, setShowGuidelines] = usePersistentState<boolean>('__hlmv_weapon_guidelines', false);
  const [isMirrored, setMirrored] = usePersistentState<boolean>('__hlmv_weapon_mirror', false);

  const settings = React.useMemo(
    () => ({ fov: clampWeaponFov(fov), showCrosshair, showGuidelines, isMirrored }),
    [fov, showCrosshair, showGuidelines, isMirrored]
  );

  const update = React.useCallback((patch: Partial<WeaponSettings>) => {
    if (patch.fov !== undefined) setFov(clampWeaponFov(patch.fov));
    if (patch.showCrosshair !== undefined) setShowCrosshair(patch.showCrosshair);
    if (patch.showGuidelines !== undefined) setShowGuidelines(patch.showGuidelines);
    if (patch.isMirrored !== undefined) setMirrored(patch.isMirrored);
  }, []);

  return [settings, update];
};
