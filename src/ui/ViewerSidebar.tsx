import * as React from 'react';
import type { ModelControls } from './useModelControls';
import { Sidebar, type SidebarTab } from './layout/Sidebar';
import { DisplayIcon, ModelIcon, SequencesIcon, WeaponIcon } from './icons';
import { DisplayTab } from './tabs/DisplayTab';
import { ModelTab } from './tabs/ModelTab';
import { SequencesTab } from './tabs/SequencesTab';
import { WeaponTab } from './tabs/WeaponTab';
import type { ViewMode, WeaponSettings } from './useWeaponSettings';

type Props = {
  isCollapsed: boolean;
  onCollapsedChange: (isCollapsed: boolean) => void;
  backgroundColor: string;
  onBackgroundColorUpdate: (color: string) => void;
  controls?: ModelControls;
  viewMode: ViewMode;
  weaponSettings: WeaponSettings;
  onWeaponSettingsChange: (patch: Partial<WeaponSettings>) => void;
};

/**
 * The sidebar with its tabs. It is a separate chunk to keep the controls' libraries out of the entry bundle
 */
export const ViewerSidebar = (props: Props) => {
  const tabs: SidebarTab[] = [
    {
      id: 'display',
      label: 'Display',
      icon: <DisplayIcon />,
      content: (
        <DisplayTab backgroundColor={props.backgroundColor} onBackgroundColorUpdate={props.onBackgroundColorUpdate} />
      )
    }
  ];

  if (props.controls) {
    tabs.push(
      { id: 'model', label: 'Model', icon: <ModelIcon />, content: <ModelTab {...props.controls} /> },
      { id: 'sequences', label: 'Sequences', icon: <SequencesIcon />, content: <SequencesTab {...props.controls} /> }
    );
  }

  if (props.controls && props.viewMode === 'weapon') {
    tabs.push({
      id: 'weapon',
      label: 'Weapon',
      icon: <WeaponIcon />,
      content: <WeaponTab settings={props.weaponSettings} onChange={props.onWeaponSettingsChange} />
    });
  }

  return <Sidebar tabs={tabs} isCollapsed={props.isCollapsed} onCollapsedChange={props.onCollapsedChange} />;
};
