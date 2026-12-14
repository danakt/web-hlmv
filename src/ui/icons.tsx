import * as React from 'react';

const Icon = ({ children }: { children: React.ReactNode }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const PlayIcon = () => (
  <Icon>
    <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
  </Icon>
);

export const PauseIcon = () => (
  <Icon>
    <path d="M4.5 2.5v11M11.5 2.5v11" strokeWidth="2.5" />
  </Icon>
);

export const StepBackIcon = () => (
  <Icon>
    <path d="M3.5 3v10" />
    <path d="M13 3v10L6 8z" fill="currentColor" />
  </Icon>
);

export const StepForwardIcon = () => (
  <Icon>
    <path d="M12.5 3v10" />
    <path d="M3 3v10l7-5z" fill="currentColor" />
  </Icon>
);

export const FolderIcon = () => (
  <Icon>
    <path d="M1.5 3.5h4.5l1.5 1.5h7v8h-13z" />
  </Icon>
);

export const PlusIcon = () => (
  <Icon>
    <path d="M8 3v10M3 8h10" />
  </Icon>
);

export const CloseIcon = () => (
  <Icon>
    <path d="M4 4l8 8M12 4l-8 8" />
  </Icon>
);

export const ResetViewIcon = () => (
  <Icon>
    <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9" />
    <path d="M2.5 2v3h3" />
  </Icon>
);

export const CollapseIcon = ({ isCollapsed }: { isCollapsed: boolean }) => (
  <Icon>
    <path d={isCollapsed ? 'M10 3.5L5.5 8l4.5 4.5' : 'M6 3.5L10.5 8 6 12.5'} />
  </Icon>
);

export const DisplayIcon = () => (
  <Icon>
    <rect x="1.5" y="2.5" width="13" height="9" rx="1" />
    <path d="M5.5 14h5" />
  </Icon>
);

export const ModelIcon = () => (
  <Icon>
    <path d="M8 1.5l6 3.25v6.5L8 14.5l-6-3.25v-6.5z" />
    <path d="M2 4.75l6 3.25 6-3.25M8 8v6.5" />
  </Icon>
);

export const SequencesIcon = () => (
  <Icon>
    <path d="M2.5 4h11M2.5 8h11M2.5 12h7" />
  </Icon>
);

export const TexturesIcon = () => (
  <Icon>
    <rect x="1.5" y="1.5" width="13" height="13" rx="1" />
    <circle cx="5.25" cy="5.25" r="1" />
    <path d="M1.5 12l4-3 2 1.5 3.5-4 3.5 3" />
  </Icon>
);

export const WeaponIcon = () => (
  <Icon>
    <circle cx="8" cy="8" r="5" />
    <path d="M8 1v4M8 11v4M1 8h4M11 8h4" />
  </Icon>
);
