export type SectionId = 'ovhd-aft' | 'ovhd' | 'glareshield' | 'front' | 'pedestal';

export interface Hotspot {
  id: string;
  label: string;
  panelId: string;
  section: SectionId | string;
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PanelImage {
  src: string;
  alt: string;
}

export interface ContentBlock {
  type: 'heading' | 'admonition' | 'html';
  title?: string;
  group?: string;
  html?: string;
  text?: string;
}

export interface ControlItem {
  id: string;
  title: string;
  group: string;
  html: string;
  text: string;
}

export interface Panel {
  id: string;
  title: string;
  section: SectionId | string;
  sourceUrl: string;
  images: PanelImage[];
  summary: string;
  blocks: ContentBlock[];
  controls: ControlItem[];
}

export interface FlightDeckData {
  generatedAt: string;
  source: string;
  hotspots: Hotspot[];
  panels: Record<string, Panel>;
}

export interface SearchResult {
  type: 'panel' | 'control';
  panelId: string;
  panelTitle: string;
  section: string;
  controlId?: string;
  controlTitle?: string;
  snippet?: string;
}
