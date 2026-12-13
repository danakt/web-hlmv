import * as React from 'react';
import type { ModelControls } from './useModelControls';
import { Sidebar, type SidebarTab } from './layout/Sidebar';
import { DisplayIcon, ModelIcon, SequencesIcon, TexturesIcon, WeaponIcon } from './icons';
import { DisplayTab } from './tabs/DisplayTab';
import { ModelTab } from './tabs/ModelTab';
import { SequencesTab } from './tabs/SequencesTab';
import { WeaponTab } from './tabs/WeaponTab';
import { TexturesTab } from './tabs/TexturesTab';
import type { TextureView } from './useTextureView';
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
  tab: string;
  onTabChange: (tab: string) => void;
  buffer: ArrayBuffer | null;
  onBufferChange: (buffer: ArrayBuffer) => void;
  textureView: TextureView;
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

  if (props.controls && props.buffer) {
    tabs.push({
      id: 'textures',
      label: 'Textures',
      icon: <TexturesIcon />,
      content: (
        <TexturesTab
          buffer={props.buffer}
          onBufferChange={props.onBufferChange}
          model={props.controls.modelData}
          view={props.textureView}
        />
      )
    });
  }

  if (props.controls && props.viewMode === 'weapon') {
    tabs.push({
      id: 'weapon',
      label: 'Weapon',
      icon: <WeaponIcon />,
      content: <WeaponTab settings={props.weaponSettings} onChange={props.onWeaponSettingsChange} />
    });
  }

  return (
    <Sidebar
      tabs={tabs}
      tab={props.tab}
      onTabChange={props.onTabChange}
      isCollapsed={props.isCollapsed}
      onCollapsedChange={props.onCollapsedChange}
    />
  );
};
