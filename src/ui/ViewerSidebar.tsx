import * as React from 'react';
import type { ModelControls } from './useModelControls';
import { Sidebar } from './layout/Sidebar';
import { Controller } from './Controller';
import { DisplayIcon } from './icons';

type Props = {
  isCollapsed: boolean;
  onCollapsedChange: (isCollapsed: boolean) => void;
  backgroundColor: string;
  onBackgroundColorUpdate: (color: string) => void;
  controls?: ModelControls;
  onModelLoad: (file: File) => void;
};

/**
 * The sidebar with its tabs. It is a separate chunk to keep the controls' libraries out of the entry bundle
 */
export const ViewerSidebar = (props: Props) => (
  <Sidebar
    isCollapsed={props.isCollapsed}
    onCollapsedChange={props.onCollapsedChange}
    tabs={[
      {
        id: 'controls',
        label: 'Controls',
        icon: <DisplayIcon />,
        content: (
          <Controller
            backgroundColor={props.backgroundColor}
            controls={props.controls}
            onBackgroundColorUpdate={props.onBackgroundColorUpdate}
            onModelLoad={props.onModelLoad}
          />
        )
      }
    ]}
  />
);
