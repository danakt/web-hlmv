import * as React from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import styles from './Sidebar.module.css';
import { cx } from '../cx';
import { CollapseIcon } from '../icons';

export type SidebarTab = {
  id: string;
  label: string;
  icon: React.ReactNode;
  content: React.ReactNode;
};

type Props = {
  tabs: SidebarTab[];
  tab: string;
  onTabChange: (tab: string) => void;
  isCollapsed: boolean;
  onCollapsedChange: (isCollapsed: boolean) => void;
};

export const Sidebar = (props: Props) => {
  const activeTab = props.tabs.some(tab => tab.id === props.tab) ? props.tab : props.tabs[0].id;

  return (
    <Tabs.Root
      className={cx(
        styles.sidebar,
        props.isCollapsed && styles.collapsed,
        // Four labels do not fit into the panel width
        props.tabs.length > 3 && styles.compact
      )}
      value={activeTab}
      onValueChange={props.onTabChange}
      orientation={props.isCollapsed ? 'vertical' : 'horizontal'}
      activationMode="manual"
    >
      <div className={styles.bar}>
        <Tabs.List className={styles.list} aria-label="Panels">
          {props.tabs.map(tab => (
            <Tabs.Trigger
              key={tab.id}
              value={tab.id}
              className={styles.trigger}
              title={tab.label}
              aria-label={tab.label}
              onClick={() => props.isCollapsed && props.onCollapsedChange(false)}
            >
              {tab.icon}
              <span className={styles.label}>{tab.label}</span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <button
          type="button"
          className={styles.collapseButton}
          title={props.isCollapsed ? 'Expand panel' : 'Collapse panel'}
          aria-expanded={!props.isCollapsed}
          onClick={() => props.onCollapsedChange(!props.isCollapsed)}
        >
          <CollapseIcon isCollapsed={props.isCollapsed} />
        </button>
      </div>

      {!props.isCollapsed &&
        props.tabs.map(tab => (
          <Tabs.Content key={tab.id} value={tab.id} className={styles.content}>
            {tab.content}
          </Tabs.Content>
        ))}
    </Tabs.Root>
  );
};
