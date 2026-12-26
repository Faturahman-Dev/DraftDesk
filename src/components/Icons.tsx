import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

const baseProps = (size: number, className?: string): React.SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'square',
  strokeLinejoin: 'miter',
  'aria-hidden': true,
  className,
});

export const BrandMarkIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <rect x="3" y="2" width="18" height="20" rx="2" fill="var(--elevated-bg)" stroke="var(--accent)" strokeWidth="2" />
    <path d="M15 2v6h6" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
    <path
      d="M7.5 9h4c2.7 0 4.5 1.7 4.5 4.5S14.2 18 11.5 18h-4V9zm2.2 1.9v5.2h1.8c1.5 0 2.4-.9 2.4-2.6s-.9-2.6-2.4-2.6H9.7z"
      fill="var(--accent)"
    />
  </svg>
);

export const NewDocIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3.5 2h6.5l3 3v9h-9.5V2z" />
    <path d="M10 2v3h3" />
    <path d="M8 7.5v4M6 9.5h4" />
  </svg>
);

export const OpenFolderIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M2 4h4.5l1.5 1.8H14V13H2V4z" />
    <path d="M2 7.5h12" />
  </svg>
);

export const SaveDiskIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M2.5 2.5h9l2 2v9h-11v-11z" />
    <path d="M5 2.5v3.5h5.5V2.5" />
    <rect x="4.8" y="9" width="6.4" height="4.5" />
  </svg>
);

export const PrintPdfIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4.5 5.5V2.5h7v3" />
    <rect x="2" y="5.5" width="12" height="5.5" />
    <rect x="4.5" y="9" width="7" height="4.5" fill="var(--elevated-bg)" />
  </svg>
);

export const UndoIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M5.5 4.5L2.5 7.5l3 3" />
    <path d="M3 7.5h6.5a3.5 3.5 0 0 1 0 7H7" />
  </svg>
);

export const RedoIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M10.5 4.5l3 3-3 3" />
    <path d="M13 7.5H6.5a3.5 3.5 0 0 0 0 7H9" />
  </svg>
);

export const PageViewIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="2" width="10" height="12" />
    <path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3.5" />
  </svg>
);

export const IndexCardsIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2" y="2.5" width="5" height="4.5" />
    <rect x="9" y="2.5" width="5" height="4.5" />
    <rect x="2" y="9" width="5" height="4.5" />
    <rect x="9" y="9" width="5" height="4.5" />
  </svg>
);

export const SidebarLeftIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2" y="2.5" width="12" height="11" />
    <path d="M6 2.5v11" />
  </svg>
);

export const SidebarRightIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2" y="2.5" width="12" height="11" />
    <path d="M10 2.5v11" />
  </svg>
);

export const ThemeLightIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="8" cy="8" r="3" />
    <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1" />
  </svg>
);

export const ThemeDarkIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12.5 9.8A5 5 0 0 1 6.2 3.5a5.5 5.5 0 1 0 6.3 6.3z" />
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="7" cy="7" r="4.2" />
    <path d="M10.2 10.2L14 14" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 13, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M2.5 8.5l3.5 3.5 7.5-7.5" />
  </svg>
);

export const AlertIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M8 2L14.5 13.5H1.5L8 2z" />
    <path d="M8 6v3.5M8 11.5v.3" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M8 3v10M3 8h10" />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" />
  </svg>
);

export const ChevronUpIcon: React.FC<IconProps> = ({ size = 13, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3.5 10l4.5-4.5L12.5 10" />
  </svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ size = 13, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3.5 6l4.5 4.5L12.5 6" />
  </svg>
);

export const SpellingIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 10.5L5.5 3.5L8 10.5M3.8 8.5h3.4" />
    <path d="M9.5 9.5l1.6 1.8 3-3.5" />
  </svg>
);

export const ThesaurusIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 2.5h9.5v11H3z" />
    <path d="M5.5 2.5v11M7.5 6h3M7.5 8.5h3" />
  </svg>
);

export const PasteIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="3.5" width="10" height="10.5" />
    <path d="M5.5 3.5V2h5v1.5" />
    <path d="M5.5 7.5h5M5.5 10h4" />
  </svg>
);

export const CutIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="4.5" cy="11.5" r="2" />
    <circle cx="11.5" cy="11.5" r="2" />
    <path d="M5.8 9.8L11.5 2.5M10.2 9.8L4.5 2.5" />
  </svg>
);

export const CopyIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="5.5" y="4.5" width="8" height="9" />
    <path d="M3.5 11.5H2.5v-9h8v1" />
  </svg>
);

export const ImageInsertIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2" y="3" width="12" height="10" />
    <circle cx="5.5" cy="6.2" r="1" />
    <path d="M2.5 11.5l3.5-3 2.5 2 2-1.8 3 2.8" />
  </svg>
);

export const NoteInsertIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M2.5 3h11v8.5H7l-3 2.5v-2.5H2.5V3z" />
    <path d="M5.5 6.2h5M5.5 8.5h3.5" />
  </svg>
);

export const GearSettingsIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="8" cy="8" r="2.5" />
    <path d="M8 2v2M8 12v2M2 8h2M12 8h2M3.8 3.8l1.4 1.4M10.8 10.8l1.4 1.4M12.2 3.8l-1.4 1.4M5.2 10.8l-1.4 1.4" />
  </svg>
);

export const TitlePageIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="2" width="10" height="12" />
    <path d="M5.5 6h5M6.5 8.5h3M5.5 11.5h2" />
  </svg>
);

export const TableViewIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2" y="2.5" width="12" height="11" />
    <path d="M2 6h12M2 9.5h12M6 6v7.5" />
  </svg>
);

export const BeatBoardIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2" y="2.5" width="3.5" height="11" />
    <rect x="6.25" y="2.5" width="3.5" height="8" />
    <rect x="10.5" y="2.5" width="3.5" height="10" />
  </svg>
);

export const OutlineIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M2.5 4h11M5 8h8.5M5 12h6.5" />
    <path d="M2.5 8h.8M2.5 12h.8" />
  </svg>
);

export const SplitUnsplitIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2.5" y="2.5" width="11" height="11" />
  </svg>
);

export const SplitVerticalIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2" y="2.5" width="12" height="11" />
    <path d="M8 2.5v11" />
  </svg>
);

export const SplitHorizontalIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2" y="2.5" width="12" height="11" />
    <path d="M2 8h12" />
  </svg>
);

export const SwapPanesIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 5.5h10M10.5 3L13 5.5 10.5 8" />
    <path d="M13 10.5H3M5.5 8L3 10.5 5.5 13" />
  </svg>
);

export const CameraShotIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2" y="4.5" width="8.5" height="7" />
    <path d="M10.5 6.8L14 4.8v6.4l-3.5-2" />
  </svg>
);

export const ListOrderedIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M6.5 4h7M6.5 8h7M6.5 12h7" />
    <path d="M2.5 3.5h1v2.5M2.5 8h1.5M2.5 12h1.5" />
  </svg>
);

export const ListBulletIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M6.5 4h7M6.5 8h7M6.5 12h7" />
    <circle cx="3.2" cy="4" r="0.8" fill="currentColor" />
    <circle cx="3.2" cy="8" r="0.8" fill="currentColor" />
    <circle cx="3.2" cy="12" r="0.8" fill="currentColor" />
  </svg>
);

export const AlignLeftIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M2.5 3.5h11M2.5 6.5h7.5M2.5 9.5h11M2.5 12.5h8.5" />
  </svg>
);

export const AlignCenterIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M2.5 3.5h11M4.2 6.5h7.6M2.5 9.5h11M4.2 12.5h7.6" />
  </svg>
);

export const AlignRightIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M2.5 3.5h11M6 6.5h7.5M2.5 9.5h11M5 12.5h8.5" />
  </svg>
);

export const AlignJustifyIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M2.5 3.5h11M2.5 6.5h11M2.5 9.5h11M2.5 12.5h11" />
  </svg>
);

export const HighlightIcon: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M9.5 2.5l4 4-6.5 6.5H3v-4l6.5-6.5z" />
    <path d="M2.5 14h11" />
  </svg>
);

