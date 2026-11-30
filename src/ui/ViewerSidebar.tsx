import * as React from 'react';
import type { ModelController } from '../lib/modelController';
import type { ModelData } from '../lib/modelDataParser';
import { Sidebar } from './layout/Sidebar';
import { Controller } from './Controller';
import { DisplayIcon } from './icons';

type Props = {
  isCollapsed: boolean;
  onCollapsedChange: (isCollapsed: boolean) => void;
  backgroundColor: string;
  onBackgroundColorUpdate: (color: string) => void;
  modelController?: ModelController;
  modelData?: ModelData;
  isLoading: boolean;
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
            isLoading={props.isLoading}
            backgroundColor={props.backgroundColor}
            modelController={props.modelController}
            modelData={props.modelData}
            onBackgroundColorUpdate={props.onBackgroundColorUpdate}
            onModelLoad={props.onModelLoad}
          />
        )
      }
    ]}
  />
);
